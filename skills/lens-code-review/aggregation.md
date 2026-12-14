# Aggregation: validate, merge, rank, filter, save

Done by the main agent over the lens reports only. Do not re-read the code here: the
moment you re-reason about the code you bring it back into context and lose the point
of the fan-out.

## 1. Validate
- A report that is not valid JSON, has no `checked`, or has findings missing a required
  field: re-run that lens once. If it fails again, record it as `failed` in `run.json`.
- Drop findings with no concrete `claim`, `why` or `suggestion`.
- Save every report as returned to `lenses/<lens id with / replaced by __>.json`.

## 2. Merge by location
Findings on the same `file` and the same spot (same symbol or overlapping lines) become
one finding:
- `lenses`: every lens that flagged it. Several lenses on one spot is the strongest
  signal that it is real.
- `severity`: the highest; `confidence`: the highest.
- `why`: keep each lens's `why`, keyed by lens. Do not blend them.
- `suggestion`: the union, deduplicated.

## 3. Rank
```
score = severity_weight * confidence * number_of_lenses
severity_weight: must_fix 4, consider 2, question 1.5, nit 0.5
```

## 4. Filter
Filtering only decides what is shown. Every finding is still saved.
- Confidence floor: hide below 0.6, unless `must_fix`.
- Asymmetric bias: findings from permissive lenses (spec-intent, safety, any
  dependencies or async lens) keep a floor of 0.4; findings only from strict lenses
  (naming, simplicity, any idioms lens) need 0.7.
- Same pattern in several files: one finding listing the places.

## 5. Save
Assign ids `F-001`, `F-002`, ... in rank order across all findings, shown or not.

`findings.json`:
```json
{
  "run": "feature-cart-3f2a91c",
  "base": "<merge-base sha>",
  "head": "<head sha>",
  "dirty": false,
  "requirement": "verbatim",
  "lenses": { "<lens id>": { "status": "reviewed", "checked": "..." } },
  "findings": [
    {
      "id": "F-001",
      "shown": true,
      "status": "open",
      "score": 6.8,
      "lenses": ["react/render-purity", "visibility"],
      "file": "...", "loc": "...",
      "severity": "must_fix", "confidence": 0.85,
      "claim": "...",
      "why": { "react/render-purity": "...", "visibility": "..." },
      "suggestion": ["..."],
      "trade_off": "...", "spec_violation": "..."
    }
  ]
}
```
`status` is `open`, `fixed` or `dropped`; follow-ups update it in place.

`report.md`, readable:
1. Header: run id, range, lenses run, lenses not applicable, lenses skipped or failed.
2. **Top 10**: the 10 highest-scoring shown findings that are not nits, grouped as Must
   Fix, Consider, Questions. Each: id, `file:loc`, severity, lenses, claim, why (per
   lens), suggestion, trade-off if any.
3. **Nits**: one line ("6 nits: F-014, F-017, ...") followed by the list.
4. **More findings**: every other finding, shown or hidden, in rank order.
5. **Positive notes**: `checked` lines of lenses that reviewed and found nothing.
6. **Not applicable**: each such lens with its one-line reason.

## The rule
The goal is not to find everything wrong, it is to surface the few things a good
reviewer would stop the change for, with the reasons. The rest is in the file for
whoever wants it.
