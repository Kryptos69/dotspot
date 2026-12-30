"""Send lens review-loan requests from your Gmail.

Dry-run by default (previews only). Real sending needs --send and a Gmail
App Password entered at the prompt or via GMAIL_APP_PASSWORD env var.
Never paste your normal Gmail password, and never share the app password.
"""
import csv, getpass, os, smtplib, sys, time
from email.message import EmailMessage
from pathlib import Path

SENDER = "Kryptosox2@gmail.com"
NAME = "Abhishek S Anu"

TEMPLATES = {
    "Sigma": (
        "Review loan request: 56mm f/1.4 DC DN for Sony E (a6700)",
        """Hi Sigma team,

I'm Abhishek S Anu, a beginner portrait photographer based in India. I shoot on a Sony a6700 and I'm writing to ask if you'd consider a review loan of the 56mm f/1.4 DC DN Contemporary for Sony E.

I'm happy to return the lens after testing. In return I'd post honest portrait work shot on it, plus a written review and behind-the-scenes posts. You can find me on X: @KryptosOx

I know I'm at the start, so no worries if you only loan to larger creators. If a loan isn't possible, any guidance on your creator/ambassador programme would help.

Shipping would be to India, and I can share the full address if you reply.

Thanks for reading,
Abhishek S Anu
Kryptosox2@gmail.com""",
    ),
    "Viltrox": (
        "Review loan request: AF 56mm f/1.7 E for Sony a6700",
        """Hi Viltrox team,

I'm Abhishek S Anu, a beginner portrait photographer in India using a Sony a6700. I'd like to ask about a review loan of your AF 56mm f/1.7 E (or the AF 85mm f/1.8 E if you prefer for portraits).

I'm fine with returning the lens after the review. I'd post real portrait photos from it and an honest review. You can find me on X: @KryptosOx

If you run a creator/review programme for smaller accounts, I'd love to be considered. Happy to share my shipping address in India on your reply.

Thanks,
Abhishek S Anu
Kryptosox2@gmail.com""",
    ),
    "Samyang": (
        "Review loan request: AF 75mm f/1.8 FE for Sony a6700",
        """Hi Samyang team,

Could you please forward this to your marketing/creator team if possible?

I'm Abhishek S Anu, a beginner portrait photographer in India shooting on a Sony a6700. I'm asking whether you'd consider a review loan of the AF 75mm f/1.8 FE for Sony E.

I can return the lens after testing, and in exchange I'd publish portrait samples and an honest review. You can find me on X: @KryptosOx

I understand if this only goes to established creators. I can provide an Indian shipping address if you decide to proceed.

Thank you,
Abhishek S Anu
Kryptosox2@gmail.com""",
    ),
}

def build(company):
    return TEMPLATES[company]

def main():
    send = "--send" in sys.argv
    rows = list(csv.DictReader(open(Path(__file__).parent / "recipients.csv", encoding="utf-8")))
    msgs = []
    for r in rows:
        subject, body = build(r["company"])
        msgs.append((r, subject, body))
        print(f"\n--- TO: {r['email']} ({r['company']}) ---\nSubject: {subject}\n\n{body}\n")

    if not send:
        print("\nDRY RUN only. Re-run with --send to actually send from your Gmail.")
        return
    pw = (os.environ.get("GMAIL_APP_PASSWORD") or getpass.getpass("Gmail App Password (hidden): ")).replace(" ", "").strip()
    try:
        s = smtplib.SMTP("smtp.gmail.com", 587, timeout=30)
        s.ehlo(); s.starttls(); s.ehlo()
        s.login(SENDER, pw)
    except Exception as e:
        sys.exit(f"Login failed ({type(e).__name__}: {e}). Check: 2-Step Verification is ON, the code is a fresh App Password for {SENDER} (not your normal password, not a revoked one), pasted with no extra spaces.)")
    for r, subject, body in msgs:
        m = EmailMessage()
        m["From"] = f"{NAME} <{SENDER}>"; m["To"] = r["email"]; m["Subject"] = subject
        m.set_content(body)
        s.send_message(m)
        print(f"Sent -> {r['email']}")
        time.sleep(20)  # gentle pace; avoid looking like spam
    s.quit()

if __name__ == "__main__":
    main()
