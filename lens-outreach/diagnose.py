"""Diagnose Gmail SMTP login. Sends nothing. Never prints the password."""
import getpass, smtplib, socket

def try_port(port, pw):
    print(f"\n--- port {port} ---")
    try:
        socket.create_connection(("smtp.gmail.com", port), timeout=15).close()
        print("TCP connect: OK")
    except Exception as e:
        print(f"TCP connect: FAILED {type(e).__name__}: {e}"); return
    try:
        if port == 465:
            s = smtplib.SMTP_SSL("smtp.gmail.com", port, timeout=30); s.ehlo()
        else:
            s = smtplib.SMTP("smtp.gmail.com", port, timeout=30); s.ehlo(); s.starttls(); s.ehlo()
        print("TLS: OK")
        s.login("Kryptosox2@gmail.com", pw)
        print("LOGIN: OK - password works, problem is elsewhere")
        s.quit()
    except Exception as e:
        print(f"FAILED: {type(e).__name__}: {e}")

pw = getpass.getpass("Fresh Gmail App Password (hidden): ").replace(" ", "").strip()
print(f"Password length after removing spaces: {len(pw)} (App Passwords are 16 - if not 16, the paste didn't land; type it slowly instead of pasting)")
if len(pw) == 16:
    try_port(587, pw)
    try_port(465, pw)
else:
    print("Skipping login tests until length is 16.")
