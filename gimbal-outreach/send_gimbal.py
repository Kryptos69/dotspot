"""Send gimbal sponsorship requests from your Gmail.

Dry-run by default. Real sending needs --send and a Gmail App Password
entered at the prompt or via GMAIL_APP_PASSWORD env var. Never stored in code.
"""
import csv, getpass, os, smtplib, sys, time
from email.message import EmailMessage
from pathlib import Path

SENDER = "Kryptosox2@gmail.com"
NAME = "Abhishek S Anu"

BODY = """Hi {team} team,

I'm Abhishek S Anu, a beginner creator/photographer based in India. I shoot on a Sony a6700 and I'm looking for a mirrorless gimbal for portrait and video work.

Would you consider providing one of your gimbals that suits the a6700 for me to keep for review and content? Please suggest the model you'd recommend. If a loan/review unit is your standard arrangement for smaller creators, I'm happy to return it after testing instead.

In return I'd post honest content shot on it and a review. You can find me on X: @KryptosOx

Shipping would be to India, and I can share the full address if you reply.

Thanks for reading,
Abhishek S Anu
Kryptosox2@gmail.com"""

TEAMS = {"FeiyuTech": "FeiyuTech", "Hohem": "Hohem", "Moza (Gudsen)": "Moza"}

def build(company):
    return (f"Gimbal request for Sony a6700 - review/sponsorship",
            BODY.format(team=TEAMS[company]))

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
    if len(pw) != 16:
        sys.exit(f"Blocked: App Password length is {len(pw)}, expected 16 after removing spaces. Re-type it slowly.")
    try:
        s = smtplib.SMTP("smtp.gmail.com", 587, timeout=30)
        s.ehlo(); s.starttls(); s.ehlo()
        s.login(SENDER, pw)
    except Exception as e:
        sys.exit(f"Login failed ({type(e).__name__}: {e}). Use a fresh App Password for {SENDER}.")
    for r, subject, body in msgs:
        m = EmailMessage()
        m["From"] = f"{NAME} <{SENDER}>"; m["To"] = r["email"]; m["Subject"] = subject
        m.set_content(body)
        s.send_message(m)
        print(f"Sent -> {r['email']}")
        time.sleep(20)
    s.quit()

if __name__ == "__main__":
    main()
