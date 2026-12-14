---
name: msm-memory
description: Update MSM project documentation after a milestone or architecture change. Use to refresh CURRENT.md, technical notes or the AGENTS.md index from the actual diff.
---

Compare the requested work with the current branch, diff and verification results before editing docs. Read the root index and only the affected files in `docs/development/`.

- `docs/CURRENT.md` records what works today, remaining release checks and the most recent verification. Supersede stale state. Keep fixture checks, live checks and unverified claims distinct.
- `docs/ROADMAP.md` records agreed future scope. Change it when the task changes the plan.
- Add durable invariants and entry points to the relevant technical topic. Use path and function names so the references survive line changes.
- Keep shared constraints and routing in `AGENTS.md`. Update links when locations change and keep detailed mechanics in the topic files. Preserve concurrent changes to docs.

Keep the update proportionate to the milestone. Report the documents changed and any release status that could not be verified.
