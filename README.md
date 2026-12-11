# 🔗 LinkNer

A fast, privacy-friendly URL shortener and click analytics app. Built to handle quick redirects without tracking cookies or storing raw IP addresses.

👉 **Live Demo:** https://linkner-six.vercel.app  

> **Heads up:** The backend is hosted on Render's free tier, so if nobody has visited in the last 15 minutes, the first login or demo click might take ~30 seconds to wake the server up. After that, everything runs at full speed.

---

## 📸 Preview

<img width="1462" height="692" alt="image" src="https://github.com/user-attachments/assets/b7ad3982-08cf-4921-910e-645c47ac4c2d" />


## 💡 The Story Behind It

A basic URL shortener is easy to build—save a link to a database, redirect, and add `+1` to a counter. I wanted to push past that and build LinkNer the way a real service handles traffic:

- **Redirects shouldn't wait on analytics.** When someone clicks a short link, they get sent to the destination immediately while click tracking happens quietly in the background.
- **Repeated clicks shouldn't hammer the database.** Active links are served straight from Redis.
- **Analytics don't need to be creepy.** You still get unique visitor counts, devices, referrers, and country-level data—without dropping cookies or saving raw IP addresses.

---

## ✨ What It Does

- **Short Links & Custom Aliases** — Generates clean Base62 short codes, or lets you pick your own custom slug (like `/my-portfolio`) and optional expiry date.
- **Instant Redirects** — Uses a Redis cache-aside layer so hot links bypass PostgreSQL completely.
- **Background Click Analytics** — Redirects fire a `302 Found` right away and push raw click info into a Redis queue. A background worker processes device, browser, OS, referrer, and GeoIP data asynchronously.
- **Privacy by Default** — Unique visitors are counted using a daily-rotating SHA-256 hash. Zero cookies, zero raw IPs stored.
- **Clean Deletion (Cache Invalidation)** — Deleting a link removes it from PostgreSQL (along with its click history) and immediately clears it from Redis so the link stops working right away.
- **Rate Limiting** — Redis-backed sliding-window rate limiter to keep link creation abuse in check.
- **1-Click Demo Mode** — Includes full JWT authentication plus a 1-click demo button so you can explore the dashboard without creating an account.

