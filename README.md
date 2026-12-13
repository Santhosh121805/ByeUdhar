# ByeUdhaar

> **Demo version:** A simulated same-day micro-loan experience for Indian street vendors.

## Simple pitch

Street vendors often need money in the morning to buy stock. ByeUdhaar gives them a small loan, and 40% of every QR payment automatically repays it during the day.

If sales are strong, the loan clears by evening. If sales are slow, the balance carries forward safely for up to seven days.

## How it works

```mermaid
flowchart LR
    A[Vendor borrows in the morning] --> B[Buys stock]
    B --> C[Customers pay by QR]
    C --> D[40% automatically repays the loan]
    D --> E{Loan cleared?}
    E -->|Yes| F[Good day + higher next limit]
    E -->|No| G[Slow day + carry forward]
```

## Demo features

- Three simulated vendors
- Sunny and rainy sales simulations
- Automatic 40% QR repayment
- Good-day and slow-day classification
- English and Hindi voice captions
- Clear loan balance, streak, and next-day limit

## Run locally

From the project root, start the backend:

```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

In another terminal, start the frontend:

```powershell
cd frontend
python -m http.server 8080
```

Open:

```text
http://127.0.0.1:8080
```

## Test

```powershell
python -m pytest backend/test_logic.py -q
```

## Note

All vendors, sales, loans, and payments are simulated for this hackathon demo.
