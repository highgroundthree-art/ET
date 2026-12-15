# Security Exclusions

The following are deliberately absent:

- Passwords and temporary login PINs.
- API keys, OAuth secrets, payment credentials, database connection strings, and access tokens.
- Student names, school IDs, NCCER IDs, email addresses, grades, dates of birth, photographs, or accommodation records.
- Student questions, answers, confidence ratings, transcripts, or bug reports.
- Production database contents.

When completing the source export, include only configuration templates such as `.env.example`. Never add a populated `.env` file. Review the Git staging list before every commit.

