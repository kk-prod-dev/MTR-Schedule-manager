---
name: msm-review
description: Review an MSM diff or pull request for correctness and regressions in scheduling, profile isolation, Electron state, editors and localization. Use when review is requested.
---

Review the requested diff and consult only the relevant topics from the root AGENTS.md. Prioritize user-visible breakage and data loss. For each changed area, follow its actual entry points and look for the applicable risks.

- Scheduling. Time conversion at midnight, deviation counted twice, linked forward/reverse trips, local overrides affecting factual views.
- Profiles. Stale results after A → B → A, IDs shared by different servers, or destructive migration of ambiguous data.
- MAGIC. Public capabilities and authentication are independent. Distinguish stale, unavailable and valid empty data.
- UI and editors. Repeated initialization, lingering timers, unsaved edits, unknown preference fields lost on save, or missing localization keys. Published map data remains untrusted and uses DOM text APIs.
- Release. Confirm claims about compatibility and migration match actual checks in the verification report.

Report concrete findings by severity with file, line, reproduction condition and impact. Separate unchecked paths from defects. Keep the review focused on regressions introduced or exposed by the change.
