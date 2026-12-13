from decimal import Decimal

import pytest

from backend.logic import (
    apply_payment_to_loan,
    calculate_day_quality,
    calculate_fee,
    calculate_limit,
    create_loan,
    ensure_no_open_loan,
    finish_loan_day,
    generate_simulated_payments,
)


def test_limit_uses_last_60_days_and_rounds_down_to_hundreds():
    sales = [100_000] * 15 + [3_999] * 60
    assert calculate_limit(sales) == 1_100


def test_fee_is_point_35_percent_with_five_rupee_minimum():
    assert calculate_fee(Decimal("1000")) == Decimal("5.00")
    assert calculate_fee(Decimal("10000")) == Decimal("35.00")


def test_qr_payment_applies_40_percent_to_balance():
    loan = create_loan(1000, [5000] * 60, 0, 1)
    updated, streak, applied, event = apply_payment_to_loan(loan, 400, 0, 1)
    assert applied == Decimal("160.00")
    assert updated["remaining"] == Decimal("845.00")
    assert streak == 0
    assert event == "payment_received"


def test_same_day_clear_increments_streak():
    loan = create_loan(1000, [5000] * 60, 0, 1)
    loan["remaining"] = Decimal("100.00")
    loan["repaid"] = loan["total"] - loan["remaining"]
    updated, streak, applied, event = apply_payment_to_loan(loan, 400, 0, 1)
    assert applied == Decimal("100.00")
    assert updated["status"] == "cleared"
    assert streak == 1
    assert event == "loan_cleared"


def test_carry_over_resets_streak():
    loan = create_loan(1000, [5000] * 60, 2, 1)
    updated, streak, event = finish_loan_day(loan, 2)
    assert updated["status"] == "carried_over"
    assert updated["day_number"] == 2
    assert streak == 0
    assert event == "carried_over"


def test_clearing_after_carry_over_does_not_restore_streak():
    loan = create_loan(1000, [5000] * 60, 0, 1)
    loan, streak, _ = finish_loan_day(loan, 0)
    loan["remaining"] = Decimal("100.00")
    loan["repaid"] = loan["total"] - loan["remaining"]
    _, streak, _, _ = apply_payment_to_loan(loan, 400, streak, 2)
    assert streak == 0


def test_second_open_loan_is_blocked():
    loan = create_loan(1000, [5000] * 60, 0, 1)
    with pytest.raises(ValueError, match="already open"):
        ensure_no_open_loan(loan)


def test_loan_becomes_overdue_after_seven_days():
    loan = create_loan(1000, [5000] * 60, 0, 1)
    streak = 0
    for _ in range(7):
        loan, streak, event = finish_loan_day(loan, streak)
    assert loan["day_number"] == 8
    assert loan["status"] == "overdue"
    assert event == "overdue"


def test_simulated_rain_day_has_fewer_and_smaller_payments():
    sunny = generate_simulated_payments(4500, "sunny", seed=17)
    rain = generate_simulated_payments(4500, "rain", seed=17)
    assert len(rain) < len(sunny)
    assert sum(rain) < sum(sunny)


def test_day_quality_at_threshold_is_good():
    result = calculate_day_quality(850, 1000)
    assert result == {"sales_ratio": 0.85, "day_quality": "good"}


def test_day_quality_just_below_threshold_is_slow():
    result = calculate_day_quality(849, 1000)
    assert result == {"sales_ratio": 0.85, "day_quality": "slow"}


def test_day_quality_just_above_threshold_is_good():
    result = calculate_day_quality(851, 1000)
    assert result == {"sales_ratio": 0.85, "day_quality": "good"}


def test_day_quality_with_zero_average_is_slow_without_crashing():
    result = calculate_day_quality(100, 0)
    assert result == {"sales_ratio": 0.0, "day_quality": "slow"}
