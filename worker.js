/* The contact form's backend. The page itself is served as static files; this only
   handles POST /api/message, checks the message and emails it to the site's owner.
   The addresses are set in wrangler.jsonc. */
const reply = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const line = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
const text = (v, max) => String(v ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/message") return new Response("Not found", { status: 404 });
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
    // Only this site's own page may use the form.
    if (request.headers.get("Origin") !== url.origin || !/^application\/json/i.test(request.headers.get("Content-Type") || "")) return reply(403, { error: "Please send this from the form on the site." });

    const { success } = await env.LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") || "unknown" });
    if (!success) return reply(429, { error: "That’s a few messages in a row. Please wait a minute and try again." });

    let data;
    try { const raw = await request.text(); if (raw.length > 20000) return reply(413, { error: "That message is too long." }); data = JSON.parse(raw); } catch {}
    if (!data || typeof data !== "object") return reply(400, { error: "That message couldn’t be read. Please try again." });

    if (line(data.site, 10)) return reply(200, { ok: true }); // a hidden box only bots fill in
    if (!(Number(data.took) > 1500)) return reply(400, { error: "That was very quick. Please press send once more." });

    const name = line(data.name, 100), email = line(data.email, 200), what = text(data.what, 4000), type = line(data.type, 40) || "Project";
    if (!name || !what) return reply(400, { error: "Please add your name and what the project is about." });
    if (!/^[^\s@<>"(),;:\\]+@[^\s@<>"(),;:\\]+\.[^\s@<>"(),;:\\]{2,}$/.test(email)) return reply(400, { error: "Please check your email address." });

    const when = line(data.when, 10).replace(/\D/g, "").slice(0, 3), link = line(data.link, 500);
    const details = [`Work: ${type}`, when && `Needed in: ${when} ${when === "1" ? "day" : "days"}`, link && `Link: ${link}`, `Email: ${email}`].filter(Boolean).join("\n");
    const body = [`${name} sent you a message from your website.`, details, what, `Press reply to answer ${name}.`].join("\n\n");
    try {
      await env.EMAIL.send({ from: { email: env.MAIL_FROM, name: "Portfolio form" }, to: env.MAIL_TO, replyTo: { email, name }, subject: `New project: ${type}, from ${name}`, text: body });
      return reply(200, { ok: true });
    } catch (e) {
      console.error("Email not sent", e?.code, e?.message);
      return reply(502, { error: "That didn’t send. Please try again, or use WhatsApp or email." });
    }
  },
};
