# Deploy `Prompt Guess Web`

End result: a public URL friends can open on their phones, and a single shared
leaderboard where everyone shows up.

What you'll do, in order:

1. ✅ Supabase project + table — **already done via MCP** (skip to verify)
2. Push the code to GitHub (~2 min)
3. Deploy on Vercel (~5 min)
4. Wire the live URL back into the share image (~1 min)
5. Send link to friends 🎉

---

## Status of your Supabase project

- **Project URL**: `https://ksfimpjstmbemoeyevrb.supabase.co`
- **Publishable (anon) key**: `sb_publishable_qUuA789hWqFBmc54wOkvfw_h93Lp2hq`
- **Table `public.leaderboard`**: created, RLS enabled, anon read+insert allowed
- **Indexes** on `daily_id`, `score desc`, `created_at desc`: created
- **Light validators** on table (handle ≤ 30 chars, score ≤ 5000): active

The two values above are already written to `.env.local` so `npm run dev` works
right now. You'll paste the same values into Vercel in step 3.

### Verify it's all wired (optional, 30 sec)

```bash
cd "Prompt Guess Web"
npm install         # if you haven't yet
npm run dev
```

Open <http://localhost:5173>, play one round, finish today's puzzle, claim a
handle. Then go to the **Leaderboard** screen — you should see your handle and
the top-right badge should say **Global** (not Local). That confirms the
Supabase connection works locally.

You can also confirm the row landed in Supabase by opening
<https://supabase.com/dashboard/project/ksfimpjstmbemoeyevrb/editor>
→ `leaderboard` table → you'll see your row.

---

## Step 2 — Push to GitHub (~2 min)

In a terminal, from the `Prompt Guess Web` folder:

```bash
git init
git add .
git commit -m "Initial commit"
```

Then create the repo on github.com and push. Either:

**Option A — using the GitHub CLI** (easiest, if `gh` is installed):

```bash
gh repo create prompt-guess-lol --public --source=. --push
```

**Option B — manually on github.com**:

1. Go to <https://github.com/new>.
2. Repo name `prompt-guess-lol`. **Public** (Vercel free needs public, or
   private + Vercel-Hobby connected — both fine).
3. Don't initialize with README/.gitignore (we already have one).
4. Click **Create repository**.
5. Copy the two commands GitHub shows under "…or push an existing repository
   from the command line", paste in your terminal. Looks like:

   ```bash
   git remote add origin https://github.com/YOU/prompt-guess-lol.git
   git branch -M main
   git push -u origin main
   ```

⚠️ Sanity-check that `.env.local` was *not* committed:

```bash
git ls-files | grep env
# should print only:  .env.example
```

If you see `.env.local` listed, run `git rm --cached .env.local` and recommit.

---

## Step 3 — Deploy on Vercel (~5 min)

1. Sign in / sign up at <https://vercel.com> (use **Continue with GitHub** — it
   auto-links your repos).
2. On the dashboard, click **Add New… → Project**.
3. In the import list, find `prompt-guess-lol` → click **Import**.
4. **Configure Project** screen:
   - **Framework Preset**: Vite (auto-detected — leave it).
   - **Root Directory**: leave as `./`.
   - **Build & Output Settings**: leave defaults (`npm run build`, output
     `dist`).
5. **Environment Variables** — expand this section and add three:

   | Name                     | Value                                                              |
   | ------------------------ | ------------------------------------------------------------------ |
   | `VITE_SUPABASE_URL`      | `https://ksfimpjstmbemoeyevrb.supabase.co`                         |
   | `VITE_SUPABASE_ANON_KEY` | `sb_publishable_qUuA789hWqFBmc54wOkvfw_h93Lp2hq`                   |
   | `VITE_SHARE_URL`         | *leave empty for now — we'll fill in after deploy*                 |

   For each one: type the **Name**, paste the **Value**, leave the
   *Environments* checkboxes (Production / Preview / Development) all checked,
   click **Add**.

6. Click **Deploy**.

Vercel builds for ~30–60 seconds, then shows:

> ✓ Your project has been successfully deployed.

You'll see a URL like `https://prompt-guess-lol.vercel.app` (or a hash-suffixed
variant). **Copy it.** Click **Visit** to open it — you should land on the
home screen.

---

## Step 4 — Put the live URL in share images (~1 min)

The share image (the PNG generated when someone hits **Share results**) prints
a URL at the bottom. Right now it falls back to `mobatrainer.com/prompt.game`.
Let's change it to your actual Vercel URL.

1. Vercel dashboard → your project → **Settings** (top tab) → **Environment
   Variables** (left sidebar).
2. Find the `VITE_SHARE_URL` row → click the three dots → **Edit**.
3. Set the value to your live URL, **including** `https://`. Example:

   ```
   https://prompt-guess-lol.vercel.app
   ```

4. **Save**.
5. Trigger a redeploy: top tab **Deployments** → row with the latest deploy →
   click `⋯` on the right → **Redeploy** → confirm. Wait ~30s.

Now any friend who hits Share gets a card with your URL printed on it.

---

## Step 5 — Send to friends 🎉

Just send them your Vercel URL. Their flow:

1. They open the URL on their phone (mobile-first design).
2. Home screen → **Open today's puzzle**.
3. Play 5 rounds (7s read window, then a live-decaying score per round).
4. After last round → modal asks them to **claim a handle**.
5. Claim → score is written to the **shared** leaderboard.
6. Tap **Leaderboard** → everyone's name shows up under Today / Week / Month /
   All Time.

Your view of the leaderboard updates the instant they finish (well, on next
view-load). The badge in the top-right of the leaderboard shows **Global** when
it's pulling from Supabase, **Local** as a fallback if the network or Supabase
is unreachable.

---

## Subsequent updates

Anything you commit + push to `main` on GitHub auto-redeploys on Vercel. No
extra setup needed.

```bash
git add .
git commit -m "Tweak game text"
git push
```

→ Vercel picks it up, builds, swaps the live deployment in ~30s.

---

## Custom domain (optional)

If you want `prompt.game.yourdomain.com` instead of `*.vercel.app`:

1. Vercel → your project → **Settings** → **Domains** → **Add**.
2. Type the domain, follow the on-screen DNS instructions (one CNAME or two
   A records, depending on your DNS provider).
3. Once it shows ✓ Valid, also update `VITE_SHARE_URL` in env vars to the new
   domain → redeploy.

---

## Common issues

**The leaderboard says "Local" instead of "Global"**
→ Your Vercel env vars aren't set, or they have a typo. Fix them in
*Settings → Environment Variables*, then **Deployments → ⋯ → Redeploy**.
Env var changes don't take effect until the next deploy.

**Friends play but don't show up**
→ Open <https://supabase.com/dashboard/project/ksfimpjstmbemoeyevrb/editor>
→ `leaderboard` table → check whether their rows arrived. If yes but the UI
doesn't show them, hard-refresh the leaderboard page. If no rows at all, the
issue is the env vars on Vercel — see above.

**A friend's score is way too high (suspicious)**
→ Each row is created from the client, so a determined cheater can spam any
score. For friends-only this is fine; if you want to lock things down later,
either:
- temporarily disable inserts: in Supabase SQL editor run
  `drop policy "anon insert" on public.leaderboard;` (reads still work,
  inserts silently fail)
- or wipe a specific row in the table editor.

**Wipe the whole leaderboard (start fresh)**
→ Supabase SQL editor: `truncate public.leaderboard;`. Or in the table editor:
select all → delete.

---

## Files involved

- `src/supabase.ts` — initialises the client from env vars
- `src/onlineLeaderboard.ts` — submit + fetch
- `src/components/LeaderboardView.tsx` — async load with Local fallback
- `src/App.tsx` — calls `submitScoreOnline()` on game completion
- `src/shareImage.ts` — uses `VITE_SHARE_URL` for the bottom URL
- `supabase-schema.sql` — schema if you want to recreate from scratch
- `.env.example` — env var shape (committed)
- `.env.local` — your real values (git-ignored)
