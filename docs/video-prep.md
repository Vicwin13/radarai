# 🎬 RadarAI — Video Prep Cheat Sheet

Everything you need to record a confident, under-7-minute video. Read this before pressing record.

---

## ⏱️ Suggested Timing (total ≈ 6 min)

| Segment | Time |
|---|---|
| Introduction | ~1 min |
| Live Demo (5 steps) | ~3 min |
| Design Question | ~2 min |

---

## 1️⃣ Introduction (~1 min) — script you can read

> "Hi, my name is [YOUR NAME], and this is my Learnable Standardisation Test project.
>
> It's called **RadarAI** — 'Radar' plus 'AI'. I chose the name because a radar's whole job is to scan a crowded space and surface the signals that matter. That's exactly what this API does: in 2026 thousands of AI tools launch every month, and RadarAI is the backend that lets a platform collect them, and lets anyone discover the newest ones, the most popular ones, and tools related to any tool they like.
>
> It's built with Node.js, Express, and MongoDB Atlas, with JWT authentication, and I'll demo it now in Postman."

---

## 2️⃣ Live Demo (~3 min) — the 5 required steps, in order

**Before recording (do these OFF camera):**
1. `npm run seed` — fresh database
2. Start server: `npm run dev`
3. Postman: run **Login** with `demo@radarai.com` / `password123` → token auto-saved
4. Copy 2 tool IDs from Atlas (or from `/api/tools/recent` response) into the Postman `:id` fields:
   - **Tool A** for "Related" demo #4 — pick e.g. **Midjourney** (Image Generation)
   - **Tool B** for "Related" demo #5 — the new tool you'll submit (ID comes from step 1's response)
5. Also copy the ID of a tool you'll upvote in step 3 (e.g. **Rytr**).

### Demo flow (talk while you click)

**① Submit a new AI tool** — `POST /api/tools`
> "I'm submitting a new tool called Gamma — an AI presentation generator. The request goes with my Bearer token, because only authenticated users can submit."
- Send → point out the `201 Created`, the tool's `_id` (copy it now!), and that `submittedBy` is your user.

**② Show it appears in Recent** — `GET /api/tools/recent`
> "Now let's verify it's live. The Recent endpoint sorts by `createdAt` descending — and there's Gamma right at the top, as the newest tool."

**③ Upvote a tool** — `POST /api/tools/:id/upvote`
> "Next, upvoting. I'll upvote Rytr with my token. The API records my vote and increments `upvoteCount` — you can see it went from 54 to 55. If I send it again, it politely tells me I've already voted — one vote per user, enforced by a unique index on user+tool."

**④ Related tools for an EXISTING tool** — `GET /api/tools/:id/related` with Tool A (e.g. Midjourney)
> "Related tools. My design decision: related means same category. Midjourney is Image Generation, so we get Leonardo AI and Playground AI — ranked by upvotes. Notice it excludes the tool itself."

**⑤ Related tools for the NEW tool** — `GET /api/tools/:id/related` with Tool B (Gamma)
> "Same endpoint, different tool. Gamma is Productivity, so we now get Notion AI, Otter and Motion instead — different results, because the category is different. This is exactly how the platform suggests alternatives to users."

---

## 3️⃣ Design Question (~2 min) — model answer

**"Explain how your Popular Tools endpoint works — what makes a tool popular, how it's stored, and how the API calculates and returns it?"**

> "In RadarAI, popularity is measured by community upvotes — the same model Product Hunt uses.
>
> **What makes a tool popular:** the number of authenticated users who upvoted it.
>
> **How it's stored:** denormalised for speed. Each Tool document has an `upvoteCount` field. Every upvote does two things: it inserts a record into a separate `upvotes` collection — which has a compound unique index on `user + tool`, so one user can never vote twice — and then atomically increments the tool's `upvoteCount` with MongoDB's `$inc` operator. Atomic means even with thousands of concurrent votes, no increment is ever lost or double-counted.
>
> **How it's returned:** `GET /api/tools/popular` simply queries the tools collection sorted by `upvoteCount` descending, with ties broken by `createdAt` so newer tools win ties — a fresh tool with the same score ranks above an older one. Because the count is precomputed on the document, this is a single indexed sort — no counting or aggregation at read time, so it stays fast even with millions of votes.
>
> If I wanted to evolve this, I could add time-decay so recent votes matter more, or separate hot/new/top feeds like Reddit does."

---

## 🎯 Grading checklist — tick these off in the video

| # | Check | Where in your demo |
|---|---|---|
| 1 | New tool submitted AND appears in Recent | Steps ① + ② |
| 2 | Upvote works successfully | Step ③ (show count increment) |
| 3 | Related returns different results for two different tools | Steps ④ vs ⑤ |
| 4 | Design question answered clearly | Segment 3 |
| 5 | Postman doc matches what was demoed | Collection = same endpoints |

---

## 💡 Pro tips

- **Have all tabs open** in Postman in demo order before recording.
- **Paste tool IDs beforehand** (except the new tool's ID — grab that live in step ①).
- Keep responses' **Pretty view** on so the JSON is readable on camera.
- Practice once end-to-end with a timer — the demo should take ~3 minutes.
- Face visible, communicate continuously, single continuous recording.
**Published Postman docs:** https://documenter.getpostman.com/view/29660512/2sBYAq1Dzx
