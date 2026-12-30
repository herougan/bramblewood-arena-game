"""2026-12-30 (package DESIGNS5): the words on the boards: picks, comparison notes, the five changes. Measured numbers come from boards.py render."""
import json, os
_m = '/home/claude/out/designs5/metrics.json'
METRICS = {k: v for k, v in (json.load(open(_m)) if os.path.exists(_m) else {}).items() if 'num64' in v and 'art120' in v}
PICKS = {}
COMPARE = {}
PRLEAD = ''
CHANGES = []
