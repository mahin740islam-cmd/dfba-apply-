# DFBA Apply Form (public)

Shudhu student admission form. Login nai, dashboard nai, student list nai.
Form submit korle data Supabase `student_applications` table e jay, admin site er **Applications** tab e dekha jay.

## Deploy (Netlify)
1. Notun GitHub repo banao (naam: dfba-apply), ei folder er shob file upload koro (`node_modules` ar `.env` chhara).
2. Netlify -> Add new site -> Import from GitHub -> ei repo.
   Build command `npm run build`, publish directory `dist` (netlify.toml e deya ache).
3. Site configuration -> Environment variables:
   - `VITE_SUPABASE_URL`  (admin site e jeta diyecho, same)
   - `VITE_SUPABASE_ANON_KEY` (admin site e jeta diyecho, same)
   - `SECRETS_SCAN_OMIT_KEYS` = `VITE_SUPABASE_URL,VITE_SUPABASE_ANON_KEY`
4. Deploy. Site name pochondomoto change koro (jemon `dfba-apply`) -> link: `https://dfba-apply.netlify.app`

Eta student der dao. Admin site er link kokhono dio na.

## Notun field (Branch / Version / HSC-SSC / Batch year)
Form e ekhon Branch, Version, HSC/SSC ar Batch year ache. Er jonno Supabase SQL Editor e
`branch-version-level.sql` file ta ekbar Run korte hobe (admin zip-eo ekta copy ache: supabase/branch-version-level.sql).

## Submit hocche na? (checklist)
1. Supabase SQL Editor e `branch-version-level.sql` (ar age `applications.sql`) run korso?
2. Cloudflare/Netlify e `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` ache? (env dile abar deploy korte hobe)
3. Site public? (Private thakle student ra form-i dekhte pabe na.)
4. Form e ekhon asol error likha ashbe, sheta dekhe upore er kono ekta thik koro.
