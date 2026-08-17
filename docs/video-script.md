# 🎬 RadarAI — Full Video Script (word-for-word)

Total: ~6:30 (under the 7:00 cap). Before recording: seed (`npm run seed`), start server (`npm run dev`), login once in Postman (token auto-saves), open all tabs in demo order, pre-paste tool IDs (Midjourney → Related tab, Rytr → Upvote tab).

---

## ⏱️ 0:00–1:00 | INTRODUCTION (face on camera, don't touch Postman yet)

> "Hi, my name is **[YOUR NAME]**, and this is my Learnable 25/26 Standardisation Test project.
>
> It's called **RadarAI** — Radar plus AI. I chose this name because a radar's entire job is to scan a crowded, noisy space and surface only the signals that matter. That's exactly the problem this API solves: in 2026, thousands of AI tools launch every month, and developers can't keep track. RadarAI is the backend that powers an AI tools directory — like Futurepedia — where users submit tools, upvote the best ones, and anyone can discover them by recency, popularity, or relation.
>
> It's built with **Node.js and Express**, uses **MongoDB Atlas** as the database, and secures submissions with **JWT authentication**. Let me show you it working live in Postman."

*(Switch screen to Postman — all tabs pre-opened, already logged in, tool IDs pre-pasted)*

---

## ⏱️ 1:00–4:00 | LIVE DEMO (talk while you click — this is 60 of your 100 points)

### ① 1:00–1:40 — Submit a new tool → `POST /api/tools`

> "First, submitting a new AI tool. This endpoint is **protected** — see the Authorization header carrying my Bearer token from logging in as the demo user. Without a valid token, the API rejects the request with a 401.
>
> I'm submitting **Gamma** — an AI presentation generator — with its name, description, category, and link."

🖱️ *Hit Send.*

> "201 Created. The response returns the full tool document — and note `upvoteCount` starts at zero, and `submittedBy` correctly references my user. I'll copy this tool's **ID**, because I'll need it later."

### ② 1:40–2:10 — Verify it in Recent → `GET /api/tools/recent`

> "Now let's confirm it's live. The Recent endpoint is **public** — no token needed. It sorts by `createdAt` descending…
>
> …and there's **Gamma at the very top** — the newest tool in the directory, exactly as expected."

### ③ 2:10–2:50 — Upvote a tool → `POST /api/tools/:id/upvote`

> "Next, upvoting — also protected. I'll upvote **Rytr**, a writing tool, with my token."

🖱️ *Send — point at the count.*

> "Success — `upvoteCount` went from 54 to **55**. Now watch this: if I send the exact same request again…"

🖱️ *Send again.*

> "…it tells me I've **already upvoted** — the count did NOT go to 56. Every vote is recorded in a separate collection with a unique index on user-plus-tool, so one user can never inflate a tool's score. That's my data integrity guarantee."

### ④ 2:50–3:25 — Related tools, EXISTING tool → `GET /api/tools/:id/related`

> "Now related tools — and this is **my design decision**: two tools are related if they share the **same category**. I'm querying with **Midjourney**, an image-generation tool…"

🖱️ *Send.*

> "…and I get **Leonardo AI and Playground AI** — the other Image Generation tools, ranked by upvotes, with Midjourney itself excluded. These are genuine alternatives a user comparing image tools would want to see."

### ⑤ 3:25–4:00 — Related tools, YOUR NEW tool → same endpoint, different ID

> "Same endpoint — but now with the ID of **Gamma**, the tool I submitted at the start."

🖱️ *Send.*

> "Completely **different results**: Notion AI, Otter.ai and Motion — because Gamma is a **Productivity** tool. Same endpoint, different input, different output — this is how the platform powers its 'you might also like' feature."

---

## ⏱️ 4:00–6:00 | DESIGN QUESTION (back to face cam, or stay on screen — your choice)

> "**How does my Popular Tools endpoint work?**
>
> **What makes a tool popular:** in RadarAI, popularity is community upvotes — the same model Product Hunt uses. Nothing else moves a tool up the ranking.
>
> **How it's stored:** I denormalize it for read speed. Every Tool document carries an `upvoteCount` field. When a user upvotes, two things happen: first, a vote record is inserted into a separate `upvotes` collection — with a compound **unique index on user plus tool**, which is what enforces one vote per user. Then the tool's `upvoteCount` is incremented using MongoDB's **`$inc` atomic operator** — atomic, so even with thousands of simultaneous votes, no increment is ever lost or double-counted. You saw that behavior live when my second upvote was rejected.
>
> **How the API returns it:** `GET /api/tools/popular` runs a **single indexed sort** — `upvoteCount` descending, with ties broken by `createdAt`, so a newer tool wins a tie against an older one. Because the count is already materialized on each document, there's **no counting or aggregation at read time** — the endpoint stays fast no matter how many votes exist. It also takes an optional `limit` query parameter, defaulting to ten.
>
> If I extended this, I'd add **time-decay** so recent votes weigh more — separating 'hot' from 'all-time top' the way Reddit does."

---

## ⏱️ 6:00–6:30 | CLOSE

> "Everything you saw is documented in my **Postman collection** — same endpoints, same behavior — the repo is on **GitHub at Vicwin13/radarai**, with a README covering setup, seeding, and these design decisions. Thanks for watching!"

---

## 🎯 Why this structure hits all 100 points

| Grading check | Where it's covered |
|---|---|
| Tool submitted + appears in Recent (20) | Demo ① + ② |
| Upvote works (20) | Demo ③ — show the increment AND the double-vote block |
| Related differs for two tools (20) | Demo ④ vs ⑤ — narrate the contrast explicitly |
| Design question clear (30) | The 3-part answer: *what makes popular → how stored → how returned* |
| Docs match demo (10) | Published Postman collection = the exact 7 endpoints used |

**Published Postman docs:** https://documenter.getpostman.com/view/29660512/2sBYAq1Dzx

## 🎬 Before you record (5-min checklist)
1. `npm run seed` → fresh DB, then `npm run dev`
2. Postman: Login once (token auto-saves), open all 6 tabs in demo order
3. Pre-paste Midjourney's ID in Related tab & Rytr's ID in Upvote tab
4. One dry run with a phone timer — if you're over 4:00 at the end of the demo, talk less between clicks
5. Single continuous recording, face visible the whole time