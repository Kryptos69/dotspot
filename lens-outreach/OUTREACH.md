# Lens outreach — Abhishek S Anu, Sony a6700, India

Status: **nothing sent yet.** Drafts are in `send_outreach.py` (dry-run prints them).

## Who gets what (Sony E-mount only — Canon/Nikon lenses won't fit your a6700)
| Company | Lens asked for | Email (verified on official site) |
|---|---|---|
| Sigma | 56mm f/1.4 DC DN Contemporary (Sony E) | pr@sigma-photo.co.jp (MEDIA INQUIRY, sigmaindia.in) |
| Viltrox | AF 56mm f/1.7 E | info@viltrox.com (viltrox.com/pages/contact-us) |
| Samyang | AF 75mm f/1.8 FE | sy_support@lksamyang.co.kr (global.samyanglens.com/pages/contact) |
| Sony | E 50mm f/1.8 OSS / FE 85mm f/1.8 | No public PR email found — use Sony India contact form instead of a guessed address |
| Tamron | — | No public PR email found — use tamron-americas.com contact form if you want to try |

## Before sending (2 minutes, required)
1. Preview: `python send_outreach.py` (emails mention only X: @KryptosOx — no portfolio/Instagram links)
2. Get a Gmail App Password: Google Account → Security → 2-Step Verification (turn on) → App passwords → create one named "lens outreach". It's a 16-character code, not your password. If you ever pasted a code in chat, revoke it there and make a new one.
3. Send: set it only in your own terminal, e.g. PowerShell:
   `$env:GMAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"` then `python send_outreach.py --send`
   Never paste it here or in any file you share/commit — the script deliberately has nowhere to store it.

## Honest expectations
- You asked for a loan/review unit and will return it — that's the realistic ask for a beginner with a small audience, and budget brands (Viltrox/Samyang) run such programmes more often than Sony/Sigma.
- No company is obliged to accept. If they reply yes, *then* share your full Indian shipping address.
- Follow up once after 7–10 days with a short reply in the same thread; don't spam daily.
