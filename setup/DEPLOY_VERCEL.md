# Put ET online (Vercel + MongoDB Atlas + Claude API)

One Vercel project serves both the web app and the API from the same link. Students just open the link: no sign-up, no names. Instructors sign in at `/login`.

## You need (one time)

1. **MongoDB Atlas** (free M0 cluster): create a database user and allow access from anywhere (`0.0.0.0/0`, Vercel has no fixed address). Copy the connection string (`mongodb+srv://...`).
2. **Claude API key** from console.anthropic.com. Pay per use; set a monthly spend limit in the Console.
3. **Vercel**: Add New Project, import `highgroundthree-art/ET`, set **Root Directory** to `source/app-source`. Vercel reads `vercel.json` for the build.

## Environment variables (Vercel, Settings, Environment Variables)

| Name | Value |
|---|---|
| `MONGO_URL` | Atlas connection string |
| `DB_NAME` | `et` |
| `ANTHROPIC_API_KEY` | your Claude API key |
| `JWT_SECRET` | any long random string |
| `SEED_DEMO_USERS` | `true` for the first deploy only, to create the instructor account |
| `SEED_INSTRUCTOR_PASSWORD` | a strong password, 12+ characters (instructor@mrellis.app) |
| `SEED_ADMIN_PASSWORD` | a strong password, 12+ characters (admin@mrellis.app) |
| `CLASS_CODE` | optional: makes students type a code first |

After the instructor can sign in, remove `SEED_DEMO_USERS` (accounts stay; passwords are never reset by the server).

Optional limits: `DAILY_MESSAGE_CAP` (per device, default 150), `GLOBAL_DAILY_MESSAGE_CAP` (whole app, default 3000), `JOINS_PER_NETWORK_PER_HOUR` (default 80).

## Check it

- Open the link on a phone: it should go straight to the tutor.
- `/login` with the instructor account shows the class dashboard (topics, struggle, "Suggest what to reinforce").
