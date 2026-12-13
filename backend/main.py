from decimal import Decimal
from typing import Literal

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .data import create_demo_state
from .logic import (
    apply_payment_to_loan,
    calculate_day_quality,
    calculate_average_daily_sales,
    calculate_fee,
    calculate_limit,
    create_loan,
    event_messages,
    finish_loan_day,
    generate_simulated_payments,
    money,
    ensure_no_open_loan,
    QR_REPAYMENT_RATE,
)


app = FastAPI(title="ByeUdhaar Demo API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

state = create_demo_state()


class AmountRequest(BaseModel):
    amount: Decimal = Field(gt=0)


class SimulateDayRequest(BaseModel):
    weather: Literal["sunny", "rain"]


def get_vendor(vendor_id):
    vendor = state["vendors"].get(vendor_id)
    if vendor is None:
        raise HTTPException(status_code=404, detail="Vendor not found.")
    return vendor


def active_loan(vendor):
    loan = vendor["loan"]
    return loan if loan is not None and loan["status"] != "cleared" else None


def public_loan(loan):
    if loan is None:
        return {
            "borrowed": 0,
            "fee": 0,
            "repaid": 0,
            "remaining": 0,
            "day_number": 0,
            "status": "none",
        }
    return {
        "borrowed": float(loan["borrowed"]),
        "fee": float(loan["fee"]),
        "repaid": float(loan["repaid"]),
        "remaining": float(loan["remaining"]),
        "day_number": loan["day_number"],
        "status": loan["status"],
    }


def require_open_loan(vendor):
    loan = active_loan(vendor)
    if loan is None:
        raise HTTPException(status_code=409, detail="There is no open loan to repay.")
    return loan


def record_sale(vendor, amount):
    vendor["daily_sales"] = money(vendor["daily_sales"] + money(amount))


def end_day(vendor):
    updated, streak, event = finish_loan_day(vendor["loan"], vendor["streak"])
    vendor["loan"] = updated
    vendor["streak"] = streak
    vendor["sales_history"].append(int(vendor["daily_sales"]))
    vendor["sales_history"] = vendor["sales_history"][-75:]
    vendor["daily_sales"] = Decimal("0.00")
    vendor["day"] += 1
    return event


@app.get("/vendors")
def list_vendors():
    return [
        {
            "id": vendor["id"],
            "name": vendor["name"],
            "shop_type": vendor["shop_type"],
            "city": vendor["city"],
            "limit": calculate_limit(vendor["sales_history"], vendor["streak"]),
            "streak": vendor["streak"],
        }
        for vendor in state["vendors"].values()
    ]


@app.get("/vendors/{vendor_id}/offer")
def get_offer(vendor_id: str, amount: Decimal = Query(gt=0)):
    vendor = get_vendor(vendor_id)
    limit = calculate_limit(vendor["sales_history"], vendor["streak"])
    if amount > limit:
        raise HTTPException(
            status_code=400,
            detail=f"Amount exceeds the current loan limit of Rs {limit}.",
        )
    fee = calculate_fee(amount)
    return {
        "limit": limit,
        "amount": float(money(amount)),
        "fee": float(fee),
        "total_to_repay": float(money(amount + fee)),
        "repayment_share": float(QR_REPAYMENT_RATE),
    }


@app.post("/vendors/{vendor_id}/borrow")
def borrow(vendor_id: str, request: AmountRequest):
    vendor = get_vendor(vendor_id)
    try:
        ensure_no_open_loan(vendor["loan"])
        limit = calculate_limit(vendor["sales_history"], vendor["streak"])
        if request.amount > limit:
            raise HTTPException(
                status_code=400,
                detail=f"Amount exceeds the current loan limit of Rs {limit}.",
            )
        loan = create_loan(
            request.amount,
            vendor["sales_history"],
            vendor["streak"],
            vendor["day"],
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    vendor["loan"] = loan
    event = "loan_started"
    messages = event_messages(
        event,
        amount=loan["borrowed"],
        total=loan["total"],
    )
    return {
        **public_loan(loan),
        "total_to_repay": float(loan["total"]),
        "event": event,
        **messages,
    }


@app.post("/vendors/{vendor_id}/payment")
def payment(vendor_id: str, request: AmountRequest):
    vendor = get_vendor(vendor_id)
    loan = require_open_loan(vendor)
    try:
        updated, streak, repaid, event = apply_payment_to_loan(
            loan, request.amount, vendor["streak"], vendor["day"]
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    vendor["loan"] = updated
    vendor["streak"] = streak
    record_sale(vendor, request.amount)
    messages = event_messages(
        event,
        amount=repaid,
        remaining=updated["remaining"],
        total=updated["total"],
    )
    return {
        **public_loan(updated),
        "payment_amount": float(money(request.amount)),
        "repayment_applied": float(repaid),
        "event": event,
        **messages,
    }


@app.post("/vendors/{vendor_id}/end-day")
def vendor_end_day(vendor_id: str):
    vendor = get_vendor(vendor_id)
    loan = active_loan(vendor)
    ending_day = vendor["day"]
    event = end_day(vendor)
    response = {"day": vendor["day"]}
    if loan is not None and event is not None:
        messages = event_messages(
            event,
            remaining=vendor["loan"]["remaining"],
            day_number=vendor["loan"]["day_number"],
        )
        response.update({"event": event, **messages})
    elif (
        vendor["loan"] is not None
        and vendor["loan"]["status"] == "cleared"
        and vendor["loan"]["cleared_day"] == ending_day
    ):
        response.update(
            {
                "event": "loan_cleared",
                **event_messages(
                    "loan_cleared",
                    amount=vendor["loan"]["repaid"],
                    total=vendor["loan"]["total"],
                ),
            }
        )
    else:
        response.update(
            {
                "event": "loan_cleared",
                "message_en": "No open loan remains; no repayment is due.",
                "message_hi": "कोई ऋण बाकी नहीं है; कोई भुगतान बाकी नहीं है।",
            }
        )
    return response


@app.get("/vendors/{vendor_id}/loan")
def get_loan(vendor_id: str):
    vendor = get_vendor(vendor_id)
    return public_loan(vendor["loan"])


@app.post("/reset")
def reset():
    global state
    state = create_demo_state()
    return {
        "message_en": "Demo reset. All loan records have been cleared.",
        "message_hi": "डेमो रीसेट हुआ। सभी ऋण रिकॉर्ड हटा दिए गए।",
        "event": "loan_cleared",
    }


@app.post("/vendors/{vendor_id}/simulate-day")
def simulate_day(vendor_id: str, request: SimulateDayRequest):
    vendor = get_vendor(vendor_id)
    require_open_loan(vendor)

    try:
        payments = generate_simulated_payments(
            vendor["typical_daily_sales"],
            request.weather,
            state["rng"].getrandbits(32),
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    timeline = []
    for payment_amount in payments:
        record_sale(vendor, payment_amount)
        loan = active_loan(vendor)
        if loan is None:
            timeline.append({"event": "sale_received", "payment_amount": payment_amount})
            continue
        updated, streak, repaid, event = apply_payment_to_loan(
            loan, payment_amount, vendor["streak"], vendor["day"]
        )
        vendor["loan"] = updated
        vendor["streak"] = streak
        timeline.append(
            {
                "payment_amount": payment_amount,
                "repayment_applied": float(repaid),
                "remaining": float(updated["remaining"]),
                "event": event,
                **event_messages(
                    event,
                    amount=repaid,
                    remaining=updated["remaining"],
                    total=updated["total"],
                ),
            }
        )

    day_sales_total = sum(payments)
    avg_daily_sales = calculate_average_daily_sales(vendor["sales_history"])
    quality = calculate_day_quality(day_sales_total, avg_daily_sales)

    end_event = end_day(vendor)
    if end_event is not None:
        timeline.append(
            {
                "event": end_event,
                **event_messages(
                    end_event,
                    amount=vendor["loan"]["repaid"],
                    remaining=vendor["loan"]["remaining"],
                    total=vendor["loan"]["total"],
                    day_number=vendor["loan"]["day_number"],
                ),
            }
        )
    else:
        end_event = "loan_cleared"

    final_loan = vendor["loan"]
    final_messages = event_messages(
        end_event,
        amount=final_loan["repaid"],
        remaining=final_loan["remaining"],
        total=final_loan["total"],
        day_number=final_loan["day_number"],
    )
    quality_messages = {
        "message_en": (
            "Aaj achha din raha."
            if quality["day_quality"] == "good"
            else "Aaj thoda dheema raha. Chinta mat kijiye."
        ),
        "message_hi": (
            "आज अच्छा दिन रहा।"
            if quality["day_quality"] == "good"
            else "आज थोड़ा धीमा रहा। चिंता मत कीजिए।"
        ),
    }
    timeline.append(
        {
            "event": "day_quality",
            "day_quality": quality["day_quality"],
            "sales_ratio": quality["sales_ratio"],
            "day_sales_total": day_sales_total,
            "avg_daily_sales": float(avg_daily_sales),
            **quality_messages,
        }
    )
    return {
        "weather": request.weather,
        "payments": payments,
        "timeline": timeline,
        "loan": public_loan(final_loan),
        "day_sales_total": day_sales_total,
        "avg_daily_sales": float(avg_daily_sales),
        **quality,
        "event": end_event,
        **final_messages,
    }
