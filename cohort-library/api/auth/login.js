import crypto from "node:crypto";
import { cookieHeader, redirectUri, configured, siteUrl } from "../_auth.js";

export default function handler(req, res) {
  if (!configured()) return res.redirect(`${siteUrl(req)}/#/?auth_error=config`);
  const state = crypto.randomBytes(16).toString("hex");
  const url = new URL("https://discord.com/oauth2/authorize");
  url.searchParams.set("client_id", process.env.DISCORD_CLIENT_ID);
  url.searchParams.set("redirect_uri", redirectUri(req));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "identify guilds");
  url.searchParams.set("state", state);
  res.setHeader("Set-Cookie", cookieHeader("ca_oauth_state", state, 600));
  res.status(302).setHeader("Location", url.toString()).end();
}
