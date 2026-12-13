# ByeUdhaar demo backend

A small FastAPI backend for a same-day micro-loan demo for street vendors.
It uses in-memory state only; restarting the server or calling `POST /reset`
restores the initial demo state.

**All vendor profiles, sales history, QR payments, and loan activity in this
demo are simulated. They are not real financial or customer data.**

## Requirements and run

Use Python 3.11.

From the project root:

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install fastapi uvicorn pytest
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```

The API is available at `http://127.0.0.1:8000`; interactive API docs are at
`http://127.0.0.1:8000/docs`.

The demo loan limit is 30% of average recent daily sales, rounded down to the
nearest Rs 100 and capped between Rs 500 and Rs 5,000. Each QR payment applies
40% toward the outstanding loan. The fee and seven-day carry-over limit are
unchanged.

Run the business-rule tests from the project root:

```powershell
.\.venv\Scripts\python.exe -m pytest backend/test_logic.py -q
```

## Example requests

Each command below assumes the server is running in another terminal. PowerShell
uses `curl.exe` to avoid its legacy `curl` alias.

```powershell
curl.exe http://127.0.0.1:8000/vendors
curl.exe "http://127.0.0.1:8000/vendors/vendor-veg/offer?amount=1000"
curl.exe -X POST http://127.0.0.1:8000/vendors/vendor-veg/borrow -H "Content-Type: application/json" -d '{"amount":1000}'
curl.exe -X POST http://127.0.0.1:8000/vendors/vendor-veg/payment -H "Content-Type: application/json" -d '{"amount":400}'
curl.exe -X POST http://127.0.0.1:8000/vendors/vendor-veg/end-day
curl.exe http://127.0.0.1:8000/vendors/vendor-veg/loan
curl.exe -X POST http://127.0.0.1:8000/reset
curl.exe -X POST http://127.0.0.1:8000/vendors/vendor-veg/simulate-day -H "Content-Type: application/json" -d '{"weather":"rain"}'
```

The simulated-day endpoint requires an open loan. For a fresh demo, borrow
before simulating a day. `weather` must be `sunny` or `rain`.
