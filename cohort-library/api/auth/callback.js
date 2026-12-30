import { COOKIE, cookieHeader, cookies, sign, siteUrl, redirectUri, courseForRole, configured } from "../_auth.js";

async function discord(path, opts = {}) {
  const r = await fetch(`https://discord.com/api/v10${path}`, opts);
  if (!r.ok) throw new Error(`Discord ${r.status}: ${(await r.text()).slice(0, 180)}`);
  return r.json();
}

export default async function handler(req, res) {
  const home = `${siteUrl(req)}/#/?auth_error=1`;
  if (!configured()) return res.status(503).json({ error: "Discord sign-in not configured" });
  const { code, state } = req.query || {};
  if (!code || !state || state !== cookies(req).ca_oauth_state) return res.redirect(home);
  try {
    const tok = await discord("/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID, client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code", code, redirect_uri: redirectUri(req),
      }),
    });
    const auth = { Authorization: `Bearer ${tok.access_token}` };
    const me = await discord("/users/@me", { headers: auth });
    const guildId = process.env.DISCORD_GUILD_ID;
    let roles = [], courses = [];
    if (guildId && process.env.DISCORD_BOT_TOKEN) {
      const bot = { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}` };
      const [member, guildRoles] = await Promise.all([
        discord(`/guilds/${guildId}/members/${me.id}`, { headers: bot }).catch(() => ({ roles: [] })),
        discord(`/guilds/${guildId}/roles`, { headers: bot }).catch(() => []),
      ]);
      roles = (member.roles || []).map(id => guildRoles.find(r => r.id === id)).filter(Boolean)
        .map(r => ({ id: r.id, name: r.name, course: courseForRole(r) })).slice(0, 20);
      courses = [...new Set(roles.map(r => r.course).filter(Boolean))];
    }
    const user = {
      id: me.id, username: me.username, globalName: me.global_name || me.username,
      avatarUrl: me.avatar ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png?size=128` : null,
      roles, courses,
    };
    res.setHeader("Set-Cookie", [
      cookieHeader(COOKIE, sign(user), 7 * 864e5),
      cookieHeader("ca_oauth_state", "", 0),
    ]);
    return res.redirect(`${siteUrl(req)}/#/`);
  } catch (e) {
    return res.status(502).json({ error: "Discord sign-in failed", detail: e.message });
  }
}
