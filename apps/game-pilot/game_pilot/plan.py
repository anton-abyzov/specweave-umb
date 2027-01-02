"""Turn a model reply into a bounded list of controller actions."""
import json
import math

BUTTONS = ("cross", "circle", "square", "triangle", "up", "down", "left", "right",
           "l1", "l2", "l3", "r1", "r2", "r3")
GUARDED = ("options", "create", "ps", "touchpad")  # menus, capture, home: off unless named
STICKS = ("left_stick", "right_stick")
MAX_HOLD_MS = 1500
MIN_HOLD_MS = 40
MAX_ACTIONS = 3


def schema(allowed):
    """JSON Schema for the model's reply, limited to the allowed controls."""
    return {
        "type": "object", "additionalProperties": False, "required": ["scene", "actions"],
        "properties": {
            "scene": {"type": "string"},
            "actions": {"type": "array", "maxItems": MAX_ACTIONS, "items": {
                "type": "object", "additionalProperties": False,
                "required": ["control", "x", "y", "hold_ms"],
                "properties": {
                    "control": {"type": "string", "enum": list(allowed) + ["wait"]},
                    "x": {"type": "number"}, "y": {"type": "number"},
                    "hold_ms": {"type": "integer"}}}}}}


def allowed_controls(extra=()):
    """Sticks and ordinary buttons, plus any guarded control named in extra."""
    bad = [c for c in extra if c not in GUARDED]
    if bad:
        raise ValueError("not a guarded control: " + ", ".join(bad))
    return STICKS + BUTTONS + tuple(dict.fromkeys(extra))


def _clamp(v, lo, hi):
    return max(lo, min(hi, v))


def parse(reply, allowed):
    """Return (scene, actions, dropped). Never raises on a bad reply: bad parts are dropped."""
    try:
        data = json.loads(reply)
    except (TypeError, ValueError):
        return "", [], ["reply is not JSON"]
    if not isinstance(data, dict):
        return "", [], ["reply is not an object"]
    actions, dropped = [], []
    raw = data.get("actions")
    if not isinstance(raw, list):
        dropped.append("actions is not a list")
    for a in (raw if isinstance(raw, list) else [])[:MAX_ACTIONS]:
        if not isinstance(a, dict):
            dropped.append("not an object")
            continue
        c = a.get("control")
        if c == "wait":
            continue
        if c not in allowed:
            dropped.append("control not allowed: %r" % (c,))
            continue
        raw_hold, raw_x, raw_y = a.get("hold_ms", 120), a.get("x", 0), a.get("y", 0)
        try:
            if any(isinstance(v, bool) for v in (raw_hold, raw_x, raw_y)):
                raise ValueError("boolean")
            x, y = float(raw_x), float(raw_y)
            if not (math.isfinite(x) and math.isfinite(y) and math.isfinite(float(raw_hold))):
                raise ValueError("not finite")  # NaN or infinity would clamp to full deflection
            hold = int(raw_hold)
        except (TypeError, ValueError, OverflowError):
            dropped.append("bad numbers for %s" % c)
            continue
        hold, x, y = _clamp(hold, MIN_HOLD_MS, MAX_HOLD_MS), _clamp(x, -1.0, 1.0), _clamp(y, -1.0, 1.0)
        if c in STICKS:
            actions.append({"control": c, "x": round(x, 2), "y": round(y, 2), "hold_ms": hold})
        else:
            actions.append({"control": c, "hold_ms": hold})
    if isinstance(raw, list) and len(raw) > MAX_ACTIONS:
        dropped.append("%d extra actions" % (len(raw) - MAX_ACTIONS))
    return str(data.get("scene", ""))[:120], actions, dropped
