"""Repeatable, simulated vendor profiles and QR sales history."""

import random
from decimal import Decimal


SALES_SEED = 20261212
HISTORY_DAYS = 75

VENDOR_PROFILES = [
    {
        "id": "vendor-veg",
        "name": "Lakshmi",
        "shop_type": "Vegetable seller",
        "city": "Bengaluru",
        "typical_daily_sales": 4500,
    },
    {
        "id": "vendor-flowers",
        "name": "Ravi",
        "shop_type": "Flower seller",
        "city": "Bengaluru",
        "typical_daily_sales": 3200,
    },
    {
        "id": "vendor-coconut",
        "name": "Meena",
        "shop_type": "Tender-coconut seller",
        "city": "Bengaluru",
        "typical_daily_sales": 6200,
    },
]


def create_demo_state():
    """Create fresh application state without sharing mutable demo data."""
    rng = random.Random(SALES_SEED)
    vendors = {}
    for profile in VENDOR_PROFILES:
        typical = profile["typical_daily_sales"]
        history = [
            max(500, round(rng.gauss(typical, typical * 0.18)))
            for _ in range(HISTORY_DAYS)
        ]
        vendors[profile["id"]] = {
            **profile,
            "sales_history": history,
            "streak": 0,
            "day": 1,
            "daily_sales": Decimal("0.00"),
            "loan": None,
        }
    return {"vendors": vendors, "rng": random.Random(SALES_SEED + 1)}
