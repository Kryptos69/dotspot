import { COOKIE, cookieHeader, siteUrl } from "../_auth.js";
export default function handler(req, res) {
  res.setHeader("Set-Cookie", cookieHeader(COOKIE, "", 0));
  if (req.method === "GET") return res.redirect(`${siteUrl(req)}/#/`);
  return res.json({ ok: true });
}
