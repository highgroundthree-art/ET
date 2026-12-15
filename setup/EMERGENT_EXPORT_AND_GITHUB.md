# Emergent Export and GitHub Completion

## Export application code

1. Open the ET project in the Emergent web workspace from a laptop.
2. Use the project's Save to GitHub or GitHub export function.
3. Select or create the intended private ET repository.
4. Review the file list before the first push.
5. Confirm `.env`, secret files, databases, uploads, logs, and student data are excluded.
6. Push the complete code and commit history.
7. Clone the repository to a clean location and verify that it can be installed using its documented instructions.

## Export data structure without student data

The production database is separate from the source-code export. Export only an empty schema description, model definitions, migrations, index definitions, or a sanitized structure sample. Do not place live student data in GitHub or this handoff.

## Complete this ZIP afterward

1. Copy the exported repository into `source/app-source/` while preserving structure.
2. Add a sanitized `.env.example` with variable names only.
3. Add an empty database schema or migration files.
4. Add test files and safe fixtures.
5. Add application images and public assets.
6. Update `MISSING_ITEMS.md`.
7. Update `FILE_MANIFEST.md`.
8. Recreate the ZIP and verify its contents.

## Git safety check

Before committing, search the staged files for credentials, connection strings, email addresses, student IDs, names, transcripts, and exported databases. If any appear, stop and remove them before pushing.

