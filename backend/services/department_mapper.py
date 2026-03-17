import json
import os

# Load departments data
_DATA_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "departments.json")

with open(_DATA_PATH, "r", encoding="utf-8") as f:
    DEPARTMENTS = json.load(f)


def map_department(complaint: str) -> dict:
    """
    Maps a complaint string to the most relevant Indian government department
    using keyword matching.

    Returns:
        dict with keys: department, full_name, level, confidence
    """
    complaint_lower = complaint.lower()

    best_match = None
    best_count = 0

    for dept_key, dept_info in DEPARTMENTS.items():
        match_count = sum(
            1 for keyword in dept_info["keywords"]
            if keyword.lower() in complaint_lower
        )
        if match_count > best_count:
            best_count = match_count
            best_match = dept_key

    # Determine confidence based on keyword match count
    if best_count >= 2:
        confidence = "High"
    elif best_count == 1:
        confidence = "Medium"
    else:
        confidence = "Low"

    # Default to Municipal Corporation if no match
    if best_match is None:
        best_match = "Municipal Corporation"

    dept_info = DEPARTMENTS[best_match]

    return {
        "department": best_match,
        "full_name": dept_info["full_name"],
        "level": dept_info["level"],
        "confidence": confidence,
    }
