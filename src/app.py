"""Explainable connection-risk calculation for Fog Mode."""

import json
import math
from datetime import datetime


def _minutes_after_midnight(value: str) -> int:
    parsed = datetime.strptime(value, "%H:%M")
    return parsed.hour * 60 + parsed.minute


def _number(payload: dict, name: str, minimum: float, maximum: float) -> float:
    value = payload.get(name)
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{name} must be a number")
    if not math.isfinite(value) or not minimum <= value <= maximum:
        raise ValueError(f"{name} must be between {minimum:g} and {maximum:g}")
    return float(value)


def calculate_risk(payload: dict) -> dict:
    """Estimate connection success under a bounded delay scenario.

    The reported delay is the midpoint of a uniform uncertainty interval.
    This simple assumption is returned explicitly so the UI never presents
    the result as a live prediction.
    """
    arrival = _minutes_after_midnight(payload["arrivalTime"])
    departure = _minutes_after_midnight(payload["departureTime"])
    # Connections crossing midnight are supported; overnight waits are capped.
    scheduled_gap = (departure - arrival) % (24 * 60)
    if scheduled_gap > 12 * 60:
        raise ValueError("Arrival and departure must be within 12 hours of each other")

    transfer = _number(payload, "transferMinutes", 0, 180)
    delay = _number(payload, "reportedDelayMinutes", 0, 360)
    uncertainty = _number(payload, "uncertaintyMinutes", 0, 180)
    update_age = _number(payload, "updateAgeMinutes", 0, 10080)

    delay_tolerance = max(0.0, scheduled_gap - transfer)
    low_delay = max(0.0, delay - uncertainty)
    high_delay = delay + uncertainty

    if scheduled_gap < transfer:
        probability = 0.0
    elif uncertainty == 0:
        probability = 1.0 if delay <= delay_tolerance else 0.0
    else:
        probability = min(1.0, max(0.0, (delay_tolerance - low_delay) / (high_delay - low_delay)))

    expected_buffer = scheduled_gap - transfer - delay
    worst_case_buffer = scheduled_gap - transfer - high_delay

    alternative = None
    alternative_time = payload.get("alternativeTime")
    if alternative_time:
        alternative_gap = (_minutes_after_midnight(alternative_time) - arrival) % (24 * 60)
        if not scheduled_gap < alternative_gap <= 12 * 60:
            raise ValueError("The alternative must leave after the connection and within 12 hours of arrival")
        alternative = {
            "departureTime": alternative_time,
            "scheduledGapMinutes": alternative_gap,
            "bufferAtReportedDelayMinutes": round(alternative_gap - transfer - delay),
            "worstCaseBufferMinutes": round(alternative_gap - transfer - high_delay),
        }

    if probability >= 0.85 and worst_case_buffer >= 10:
        status = "comfortable"
        headline = "Your connection has room to absorb a delay."
    elif probability >= 0.6:
        status = "tight"
        headline = "You may make it, but the margin is narrow."
    elif probability >= 0.25:
        status = "at-risk"
        headline = "This connection is at risk under the delay range."
    else:
        status = "unlikely"
        headline = "The connection looks unlikely under this scenario."

    if update_age <= 15:
        freshness = "fresh"
        freshness_text = "Update is recent (15 minutes or less)."
    elif update_age <= 45:
        freshness = "aging"
        freshness_text = "Update is aging; confirm with the station or railway source."
    else:
        freshness = "stale"
        freshness_text = "Update is stale; do not rely on this estimate without a fresh check."

    if freshness == "stale":
        next_action = "Get a fresh arrival update from the railway or station before choosing a connection."
    elif status in ("at-risk", "unlikely"):
        next_action = "Check the next departure and confirm its availability before changing your plan."
    elif status == "tight" or freshness == "aging":
        next_action = "Confirm the arrival platform and refresh the delay update before transferring."
    else:
        next_action = "Keep the connection in your plan and check for updates before arrival."

    return {
        "status": status,
        "headline": headline,
        "chancePercent": round(probability * 100),
        "scheduledGapMinutes": round(scheduled_gap),
        "transferMinutes": round(transfer),
        "delayToleranceMinutes": round(delay_tolerance),
        "expectedBufferMinutes": round(expected_buffer),
        "worstCaseBufferMinutes": round(worst_case_buffer),
        "delayRangeMinutes": [round(low_delay), round(high_delay)],
        "freshness": freshness,
        "freshnessText": freshness_text,
        "nextAction": next_action,
        "scenarios": [
            {"label": "Reported delay", "bufferMinutes": round(expected_buffer)},
            {"label": "Extra 5 min to change platforms", "bufferMinutes": round(expected_buffer - 5)},
            {"label": "Delay grows by 10 min", "bufferMinutes": round(expected_buffer - 10)},
        ],
        "alternative": alternative,
        "method": "Uniform scenario range around the reported delay; this is not a live train prediction.",
    }


def handler(event, _context):
    headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST,OPTIONS",
    }
    try:
        raw = event.get("body") or "{}"
        payload = json.loads(raw) if isinstance(raw, str) else raw
        result = calculate_risk(payload)
        return {"statusCode": 200, "headers": headers, "body": json.dumps(result)}
    except (KeyError, TypeError, ValueError, json.JSONDecodeError) as error:
        return {
            "statusCode": 400,
            "headers": headers,
            "body": json.dumps({"error": str(error) or "Enter a valid scenario."}),
        }
