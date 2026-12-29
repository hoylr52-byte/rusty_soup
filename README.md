# Media Library

A simple personal media library for shows, movies, comics and shorts.

- **Public visitors** can only browse and watch
- **Admins** can easily add shows → seasons → episodes
- User accounts with roles
- Designed to run locally and deploy to **Vercel**

---

## Quick Start (Local)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set a strong `NEXTAUTH_SECRET` (you can generate one with `openssl rand -base64 32`).

3. **Create the database**
   ```bash
   npx prisma db push
   ```

4. **Run the app**
   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

6. **Register** the first account → it automatically becomes **ADMIN**.

---

## How to add content (very easy)

1. Login as the admin
2. Go to **Admin** in the top nav
3. Fill the form → **Create Show**
4. Click **Manage Seasons & Episodes**
5. Add Season numbers
6. Add Episodes (with video URL)

That’s it. Visitors will see everything immediately.

---

## Deploying to Vercel (so it saves for everyone)

### 1. Database (required for persistence)

Use a free Postgres provider:

- **Neon** (recommended) → https://neon.tech  
  or  
- **Supabase** → https://supabase.com

Create a project → copy the connection string.

### 2. Push code to GitHub

```bash
git init
git add .
git commit -m "Initial media library"
# create a repo on GitHub and push
```

### 3. Deploy on Vercel

1. Go to https://vercel.com → New Project → Import your GitHub repo
2. Add these **Environment Variables**:

| Name             | Value                                      |
|------------------|--------------------------------------------|
| `DATABASE_URL`   | your Neon/Supabase Postgres connection string |
| `NEXTAUTH_URL`   | `https://your-project.vercel.app`          |
| `NEXTAUTH_SECRET`| a long random string                       |

3. Deploy

4. After first deploy, the database tables are created automatically (Prisma runs on build).

### 4. About video files

Right now you paste **direct video URLs** (e.g. from Cloudflare R2, Bunny, Backblaze, Google Drive public links, etc.).

For a complete solution later you can add:
- Vercel Blob
- Cloudflare R2 + Uploadthing / custom upload

---

## Making yourself Admin later

If you need to promote another user:

```bash
npx prisma studio
```

Open the User table and change `role` to `ADMIN`.

---

## Tech Stack

- Next.js 15 (App Router)
- NextAuth.js (credentials)
- Prisma + SQLite (local) / Postgres (production)
- Tailwind CSS

---

## Notes

- This is for **your own content** or content you have rights to host.
- Do not use this to distribute copyrighted material without permission.
- The first registered user is always Admin.

Enjoy your library!
