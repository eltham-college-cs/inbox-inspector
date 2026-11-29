# Inbox Inspector

Year 8 Cyber Security: phishing. Pupils inspect fake emails, click the suspicious parts, choose why each one is a red flag, then report phishing or mark the email as safe. All companies in it are fictional.

| Level | What pupils do |
|---|---|
| MUST | 3 phishing emails (Pixelplay, ParcelPost, School IT): 6 red flags each, at least 4 to find |
| SHOULD | Real or phish? 4 emails, 1 of them genuine |
| COULD | Explain it: name the trick behind 8 lines (urgency, authority, fear, curiosity, greed) |

- **Pupil link:** `https://eltham-college-cs.github.io/inbox-inspector/`
- **Demo (embedded in the slides, nothing saved):** `…/inbox-inspector/#demo`
- **Teacher (everything unlocked):** `…/inbox-inspector/#teacher_code`

Progress is saved in the pupil's browser. **My results** shows the red-flags table for books and has a Print / save PDF button.

To change emails, edit `emails.js`. No other file needs touching.

## Deploy to GitHub Pages
1. Create the repo `inbox-inspector` in `eltham-college-cs`.
2. Push this folder to `main`.
3. Settings → Pages → Deploy from a branch → `main` / root.

## Test locally
`python3 -m http.server 8000`, then open http://localhost:8000
