# 🏠 Abode — AI Job Matching Landing Page

A beautiful, production-ready Next.js landing page for Abode: an AI-powered job matching service.

---

## ✅ What's Included

- Modern dark-themed landing page with animated UI
- CV upload (PDF, drag & drop, max 10MB)
- LinkedIn URL input
- Job preference form (role, location, work type, salary range)
- Supabase integration (database + file storage)
- API route for server-side submissions
- Ready to deploy on **Vercel** (recommended) or **Railway**

---

## 🗄️ Step 1: Set Up Supabase (5 minutes)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **"New project"** — name it `abode`, choose a region close to your users
3. Wait ~2 minutes for it to spin up

### Create the database table

In your Supabase project, go to **SQL Editor** and paste this:

```sql
CREATE TABLE job_seekers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  email TEXT NOT NULL,
  linkedin_url TEXT,
  desired_role TEXT NOT NULL,
  location TEXT NOT NULL,
  work_type TEXT CHECK (work_type IN ('remote', 'hybrid', 'onsite')) NOT NULL,
  salary_min INTEGER,
  salary_max INTEGER,
  currency TEXT DEFAULT 'EUR',
  cv_file_path TEXT,
  status TEXT DEFAULT 'pending'
);

-- Allow anyone to insert (for the public form)
ALTER TABLE job_seekers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public inserts" ON job_seekers FOR INSERT TO anon WITH CHECK (true);

-- Allow you (service role) to read everything
CREATE POLICY "Allow admin reads" ON job_seekers FOR SELECT USING (auth.role() = 'service_role');
```

Click **Run**.

### Create the CV storage bucket

1. In Supabase, go to **Storage** → **New bucket**
2. Name it: `cvs`
3. Make it **Private**
4. Go to **Storage → Policies** and add a policy:
   - For bucket `cvs`, operation **INSERT**, role **anon**
   - Policy: `true` (allows all uploads — you can tighten this later)

### Get your API keys

Go to **Settings → API** and copy:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 🚀 Deploy on Vercel (Recommended — Free)

1. Push this project to a GitHub repo:
   ```bash
   git init
   git add .
   git commit -m "Initial Abode commit"
   # Create a repo on github.com, then:
   git remote add origin https://github.com/YOUR_USERNAME/abode.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your GitHub repo

3. During setup, add these **Environment Variables**:
   ```
   NEXT_PUBLIC_SUPABASE_URL         = https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY    = eyJhbGc...
   ```

4. Click **Deploy** — done! Vercel gives you a free `.vercel.app` URL.

---

## 🚂 Deploy on Railway (Alternative)

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
2. Select your repo
3. Click **Variables** and add:
   ```
   NEXT_PUBLIC_SUPABASE_URL         = https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY    = eyJhbGc...
   ```
4. Railway will auto-detect Next.js and deploy. 

---

## 💻 Run Locally

```bash
# Install dependencies
npm install

# Create your env file
cp .env.local.example .env.local
# Edit .env.local and add your Supabase keys

# Start dev server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## 📊 Viewing Submissions

In Supabase, go to **Table Editor → job_seekers** to see all submissions.

For CV files, go to **Storage → cvs**.

---

## 🛠️ Customisation Tips

| What to change | Where |
|---|---|
| Brand name / copy | `app/page.tsx` — hero section |
| Colors | `app/globals.css` — `:root` variables |
| Add email notifications | Use Supabase Edge Functions + Resend |
| Custom domain | Vercel/Railway dashboard → Domains |

---

## 📁 Project Structure

```
abode/
├── app/
│   ├── page.tsx          # Main landing page
│   ├── layout.tsx        # Root layout + metadata
│   ├── globals.css       # Design system / CSS variables
│   └── api/submit/       # API route (server-side)
├── lib/
│   └── supabase.ts       # Supabase client + types
├── vercel.json           # Vercel deployment config
├── railway.toml          # Railway deployment config
└── README.md             # This file
```
