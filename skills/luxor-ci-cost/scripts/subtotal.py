"""Estimate one runner's subtotal from seconds billed per started minute."""
import argparse
from decimal import Decimal, InvalidOperation


def subtotal(rate, seconds):
    if not rate.is_finite() or rate < 0:
        raise ValueError("Expected a finite nonnegative rate")
    if not seconds or any(t <= 0 for t in seconds):
        raise ValueError("Provide positive whole seconds for each attempt")
    minutes = [(t + 59) // 60 for t in seconds]
    return minutes, sum(minutes) * rate


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("rate", help="price per started minute")
    parser.add_argument("seconds", type=int, nargs="+")
    args = parser.parse_args()
    try:
        units, amount = subtotal(Decimal(args.rate), args.seconds)
    except (InvalidOperation, ValueError) as exc:
        parser.error(f"Invalid billing input: {exc}")
    print(f"Minutes per attempt: {units}. Total minutes: {sum(units)}. Estimated subtotal: {amount}")
