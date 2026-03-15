from datetime import date
from typing import List, Tuple


def calculate_clean_yoe(date_ranges: List[Tuple[str, str]]) -> float:
    """
    Accepts a list of (start, end) strings in YYYY-MM format.
    "present" in end is treated as today.
    Merges overlapping/contiguous spans so double-counted time isn't inflated.
    Returns total non-overlapping months / 12 as a float.
    """
    today = date.today()

    def parse(s: str) -> date:
        if s.lower() == "present":
            return today
        parts = s.split("-")
        year, month = int(parts[0]), int(parts[1])
        return date(year, month, 1)

    intervals: List[Tuple[date, date]] = []
    for start_str, end_str in date_ranges:
        try:
            s, e = parse(start_str), parse(end_str)
            if s <= e:
                intervals.append((s, e))
        except (ValueError, IndexError):
            continue

    if not intervals:
        return 0.0

    intervals.sort(key=lambda x: x[0])

    merged: List[Tuple[date, date]] = [intervals[0]]
    for start, end in intervals[1:]:
        last_start, last_end = merged[-1]
        if start <= last_end:
            merged[-1] = (last_start, max(last_end, end))
        else:
            merged.append((start, end))

    total_months = 0
    for start, end in merged:
        months = (end.year - start.year) * 12 + (end.month - start.month)
        total_months += max(0, months)

    return round(total_months / 12, 1)
