# Missing Items

**Update (December 15, 2026):** The app source (backend, frontend, tests) was copied from the Emergent project "Ellis Circuit" into `source/app-source/`. Still missing: the database export, deployment settings, environment values (see `source/app-source/backend/.env.example` for names only), and the `.md` notes inside Emergent (README, TEMPLATE, test_result).

The following components could not be included because they are stored inside the Emergent project and were never exported or made available in this workspace:

1. Frontend application source code.
2. Mobile application source code.
3. Backend/API source code.
4. Package manifests and lock files.
5. Database models, migrations, indexes, and production schema export.
6. Authentication configuration.
7. Runtime system prompt and AI orchestration code actually installed in the app.
8. Deployment configuration and hosting metadata.
9. Environment-variable names and service configuration.
10. Application-created icons, logos, screenshots, and interface assets.
11. Build logs, test logs, error logs, and version history.
12. The deployed web address and current published-build identifier.
13. Git commit history because no ET Git repository was connected here.

## How to recover them

Open the ET project in Emergent from a laptop and use its GitHub export or Save to GitHub function. Export the database structure separately. Do not export production student records into this handoff. Full steps are in `setup/EMERGENT_EXPORT_AND_GITHUB.md`.

Until those materials are added, this ZIP should be treated as a product-and-pilot handoff rather than a restorable application backup.

