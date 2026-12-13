"""Pure business rules for the simulated ByeUdhaar demo."""

import random
from decimal import Decimal, ROUND_FLOOR, ROUND_HALF_UP


HISTORY_WINDOW_DAYS = 60
GOOD_DAY_THRESHOLD = Decimal("0.85")
BASE_LIMIT_SHARE = Decimal("0.30")
MIN_LOAN_LIMIT = 500
MAX_LOAN_LIMIT = 5000
LIMIT_ROUNDING_UNIT = 100
STREAK_BONUS_PER_DAY = Decimal("0.05")
MAX_STREAK_BONUS_DAYS = 5
FEE_RATE = Decimal("0.0035")
MINIMUM_FEE = Decimal("5.00")
QR_REPAYMENT_RATE = Decimal("0.40")
MAX_LOAN_DAYS = 7
MONEY_QUANTUM = Decimal("0.01")
SUNNY_MIN_PAYMENTS = 6
SUNNY_MAX_PAYMENTS = 10
RAIN_PAYMENT_COUNT_FACTOR = Decimal("0.60")
SUNNY_SALES_FACTOR_MIN = Decimal("0.75")
SUNNY_SALES_FACTOR_MAX = Decimal("1.25")
RAIN_SALES_FACTOR_MIN = Decimal("0.45")
RAIN_SALES_FACTOR_MAX = Decimal("0.65")


def money(value):
    return Decimal(str(value)).quantize(MONEY_QUANTUM, rounding=ROUND_HALF_UP)


def calculate_average_daily_sales(sales_history):
    if not sales_history:
        return Decimal("0")
    recent_sales = sales_history[-HISTORY_WINDOW_DAYS:]
    return Decimal(str(sum(recent_sales))) / len(recent_sales)


def calculate_day_quality(day_sales_total, avg_daily_sales):
    day_sales_total = Decimal(str(day_sales_total))
    avg_daily_sales = Decimal(str(avg_daily_sales))
    if avg_daily_sales <= 0:
        sales_ratio = Decimal("0")
        raw_ratio = Decimal("0")
    else:
        raw_ratio = day_sales_total / avg_daily_sales
        sales_ratio = raw_ratio.quantize(
            Decimal("0.01"), rounding=ROUND_HALF_UP
        )
    return {
        "sales_ratio": float(sales_ratio),
        "day_quality": "good" if raw_ratio >= GOOD_DAY_THRESHOLD else "slow",
    }


def calculate_limit(sales_history, streak_days=0):
    if not sales_history:
        raise ValueError("Sales history is required to calculate a loan limit.")

    average_sales = calculate_average_daily_sales(sales_history)
    raw_base_limit = average_sales * BASE_LIMIT_SHARE
    rounded_base_limit = (
        int(raw_base_limit // LIMIT_ROUNDING_UNIT) * LIMIT_ROUNDING_UNIT
    )
    base_limit = min(MAX_LOAN_LIMIT, max(MIN_LOAN_LIMIT, rounded_base_limit))

    bonus_days = min(max(int(streak_days), 0), MAX_STREAK_BONUS_DAYS)
    adjusted_limit = Decimal(base_limit) * (
        Decimal("1") + STREAK_BONUS_PER_DAY * bonus_days
    )
    return min(MAX_LOAN_LIMIT, int(adjusted_limit.to_integral_value(rounding=ROUND_FLOOR)))


def calculate_fee(amount):
    amount = money(amount)
    return max(MINIMUM_FEE, money(amount * FEE_RATE))


def ensure_no_open_loan(loan):
    if loan is not None and loan["status"] != "cleared":
        raise ValueError("A loan is already open for this vendor.")


def create_loan(amount, sales_history, streak_days, current_day):
    amount = money(amount)
    if amount <= 0:
        raise ValueError("Loan amount must be greater than zero.")

    limit = calculate_limit(sales_history, streak_days)
    if amount > limit:
        raise ValueError(f"Amount exceeds the current loan limit of Rs {limit}.")

    fee = calculate_fee(amount)
    total = money(amount + fee)
    return {
        "borrowed": amount,
        "fee": fee,
        "total": total,
        "repaid": money(0),
        "remaining": total,
        "day_number": 1,
        "borrowed_day": current_day,
        "cleared_day": None,
        "status": "active",
    }


def apply_payment_to_loan(loan, payment_amount, streak_days, current_day):
    if loan is None or loan["status"] == "cleared":
        raise ValueError("There is no open loan to repay.")
    payment_amount = money(payment_amount)
    if payment_amount <= 0:
        raise ValueError("Payment amount must be greater than zero.")

    repayment = min(loan["remaining"], money(payment_amount * QR_REPAYMENT_RATE))
    updated = dict(loan)
    updated["repaid"] = money(updated["repaid"] + repayment)
    updated["remaining"] = money(updated["remaining"] - repayment)
    updated_streak = streak_days

    if updated["remaining"] == 0:
        updated["status"] = "cleared"
        updated["cleared_day"] = current_day
        if current_day == updated["borrowed_day"]:
            updated_streak += 1
        event = "loan_cleared"
    else:
        event = "payment_received"
    return updated, updated_streak, repayment, event


def finish_loan_day(loan, streak_days):
    if loan is None or loan["status"] == "cleared":
        return loan, streak_days, None

    updated = dict(loan)
    updated["day_number"] += 1
    streak_days = 0
    if updated["day_number"] > MAX_LOAN_DAYS:
        updated["status"] = "overdue"
        event = "overdue"
    else:
        updated["status"] = "carried_over"
        event = "carried_over"
    return updated, streak_days, event


def generate_simulated_payments(typical_daily_sales, weather, seed):
    if weather not in {"sunny", "rain"}:
        raise ValueError('Weather must be either "sunny" or "rain".')

    rng = random.Random(seed)
    sunny_payment_count = rng.randint(SUNNY_MIN_PAYMENTS, SUNNY_MAX_PAYMENTS)
    if weather == "rain":
        payment_count = max(
            1, round(sunny_payment_count * float(RAIN_PAYMENT_COUNT_FACTOR))
        )
        sales_factor = rng.uniform(
            float(RAIN_SALES_FACTOR_MIN), float(RAIN_SALES_FACTOR_MAX)
        )
    else:
        payment_count = sunny_payment_count
        sales_factor = rng.uniform(
            float(SUNNY_SALES_FACTOR_MIN), float(SUNNY_SALES_FACTOR_MAX)
        )

    total_sales = typical_daily_sales * sales_factor
    return [
        max(1, round(total_sales / payment_count))
        for _ in range(payment_count)
    ]


def format_rupees(value):
    value = money(value)
    if value == value.to_integral_value():
        return f"{int(value):,}"
    return f"{value:,.2f}"


def event_messages(event, amount=0, remaining=0, total=0, day_number=1):
    amount_text = format_rupees(amount)
    remaining_text = format_rupees(remaining)
    total_text = format_rupees(total)
    if event == "loan_started":
        return {
            "message_en": (
                f"Loan of Rs {amount_text} started; "
                f"Rs {total_text} total to repay."
            ),
            "message_hi": (
                f"₹{amount_text} का ऋण शुरू हुआ; "
                f"कुल ₹{total_text} चुकाने हैं।"
            ),
        }
    if event == "payment_received":
        return {
            "message_en": f"Rs {amount_text} received, Rs {remaining_text} left.",
            "message_hi": f"₹{amount_text} प्राप्त हुए, ₹{remaining_text} बाकी हैं।",
        }
    if event == "loan_cleared":
        return {
            "message_en": f"Loan cleared. Rs {amount_text} repaid.",
            "message_hi": f"ऋण चुकता हुआ। ₹{amount_text} चुका दिए गए।",
        }
    if event == "carried_over":
        return {
            "message_en": (
                f"Rs {remaining_text} remain; the loan carries over "
                f"to day {day_number}."
            ),
            "message_hi": (
                f"₹{remaining_text} बाकी हैं; ऋण दिन {day_number} तक जारी है।"
            ),
        }
    if event == "overdue":
        return {
            "message_en": f"Loan overdue with Rs {remaining_text} remaining.",
            "message_hi": f"₹{remaining_text} बाकी हैं; ऋण की अवधि समाप्त होकर बकाया है।",
        }
    raise ValueError(f"Unsupported loan event: {event}")
