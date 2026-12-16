# ET - Ellis Tutor (standalone web app)

Static page in `public/`, two server functions in `api/`. No dependencies.

## Deploy on Vercel
1. Import the repository. If this folder is inside a larger repo, set Root Directory to it. Framework preset: Other.
2. Add environment variables: `ANTHROPIC_API_KEY`, `ACCESS_CODES` (comma or newline separated), optional `MODEL`.
3. Deploy. Redeploy after changing any variable.

Set a monthly spend limit in the Claude Console: the in-app rate limit is best effort only.
Never commit the API key or student codes.

Student reports and safety flags appear in Vercel logs (`student_report`, `safety_flag`). Log retention is short.
