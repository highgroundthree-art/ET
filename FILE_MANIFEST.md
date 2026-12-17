# File Manifest

## Package root

- `README.md` — Package purpose, status, and starting instructions.
- `ET_MASTER_FOUNDATION_AND_RECOVERY_BLUEPRINT.md` — Canonical founder intent, product rules, design and restart blueprint.
- `FILE_MANIFEST.md` — Complete inventory of packaged files.
- `MISSING_ITEMS.md` — Components that were unavailable and could not be included.
- `SECURITY_EXCLUSIONS.md` — Sensitive information deliberately excluded.

- `REVIEW.md` — Design review: holes, risks, and suggested fixes.
- `EMERGENT_FIX_PROMPT.md` — Instructions to paste into Emergent.
- `.gitignore` — Keeps secrets and generated codes out of Git.

## Documents

- `docs/ET_Master_Foundation_and_Recovery_Blueprint.docx` — Word edition of the blueprint.
- `docs/APP_BUILD_BRIEF.md` — Consolidated description of the requested ET application.
- `docs/PRODUCT_DECISIONS.md` — Non-negotiable product and instructional decisions.
- `docs/DEPLOYMENT_AND_CLASSROOM_PILOT.md` — Laptop access, publishing, and classroom rollout.
- `docs/BACKEND_REPORTING_SPEC.md` — Instructor dashboard and data-record requirements.
- `docs/FERPA_PRIVACY_SAFEGUARDS.md` — Data-minimization and student-privacy rules.
- `docs/BUG_AND_STRESS_TEST_PLAN.md` — Four-day quality-assurance plan and bug-report format.
- `docs/OPEN_TASKS.md` — Prioritized incomplete work.
- `docs/ET_Anonymous_Pilot_Identifiers_36.docx` — Printable two-page Word document containing 36 testing codes.

## Data

- `data/anonymous_pilot_identifiers.csv` — The same 36 random ET testing codes in machine-readable form.

## Images

- `images/identifier-sheet-page-1.png` — Rendered preview of the first identifier page.
- `images/identifier-sheet-page-2.png` — Rendered preview of the second identifier page.

## Source

- `source/supporting-tools/build_et_identifiers.py` — Python source used to generate the Word identifier sheet.
- `source/app-source/` — The ET app copied from the Emergent project "Ellis Circuit": `backend/` (FastAPI, MongoDB, tutor prompt in `server.py`), `frontend/` (Expo / React Native), and `backend/.env.example` (variable names only).

## Setup

- `setup/SETUP_INSTRUCTIONS.md` — Known setup and verification steps.
- `setup/DEPLOY_VERCEL.md` — How to put ET online as one shareable link (Vercel, MongoDB Atlas, Claude API key).
- `setup/EMERGENT_EXPORT_AND_GITHUB.md` — Procedure for completing the technical export and GitHub transfer.

