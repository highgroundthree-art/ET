# ET Application Handoff Package

This package preserves the ET product definition, classroom-pilot materials, setup guidance, privacy safeguards, testing plan, supporting document source, and all ET files currently accessible in this workspace.

## Plain status

This is a **partial technical handoff**. The app source is now in `source/app-source/` (copied from the Emergent project "Ellis Circuit" on December 15, 2026); the database, deployment settings and secrets are not included.

The application itself was generated in Emergent. Its frontend source, backend source, dependency files, database schema, deployment configuration, and runtime assets were not exported into this workspace and therefore could not be placed in this ZIP. No attempt has been made to recreate or pretend that missing code is present.

The package does include:

- ET's product purpose and behavioral rules.
- The build brief used to initialize the application.
- Classroom deployment and four-day testing guidance.
- Backend reporting requirements.
- Privacy and student-data safeguards.
- Open development tasks.
- The 36 anonymous pilot identifiers in Word and CSV formats.
- The source script that generated the printable identifier document.
- Rendered images of both printable pages.
- Instructions for exporting the remaining application components from Emergent and transferring them to GitHub.

## Before anything else

- This repository is public. The codes in `data/`, `docs/` and `images/` are samples only. Generate new ones for students.
- Read `REVIEW.md` (known holes and risks).
- Paste `EMERGENT_FIX_PROMPT.md` into Emergent to fix scrolling and related problems.

## Start here

1. Read `ET_MASTER_FOUNDATION_AND_RECOVERY_BLUEPRINT.md`. It is the canonical source of truth.
2. Read `MISSING_ITEMS.md`.
3. Read `docs/PRODUCT_DECISIONS.md` before changing ET's behavior.
4. Follow `setup/EMERGENT_EXPORT_AND_GITHUB.md` to obtain the actual application source.
5. Follow `docs/DEPLOYMENT_AND_CLASSROOM_PILOT.md` before classroom use.
6. Use `FILE_MANIFEST.md` to confirm package contents.

## Security statement

This package intentionally contains no passwords, API keys, payment information, student names, student identifiers, school email addresses, grades, accommodation information, or student interaction records.

