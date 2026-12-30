import { COOKIE, cookies, verify } from "../_auth.js";
export default function handler(req, res) {
  const user = verify(cookies(req)[COOKIE]);
  res.setHeader("Cache-Control", "no-store");
  return res.json({ user });
}
