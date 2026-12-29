/* Buttons, links, player and contact form. The scrolling reel is in reel.js. */
{
  const $ = id => document.getElementById(id), still = matchMedia("(prefers-reduced-motion: reduce)");
  const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
  const type = id => TYPES.find(x => x.id === id);
  $("year").textContent = new Date().getFullYear();

  // ---- Buttons scrub: the fill follows the pointer like a playhead
  document.addEventListener("pointermove", e => {
    const b = e.target.closest?.(".btn"); if (!b || e.pointerType === "touch") return;
    const r = b.getBoundingClientRect(); b.style.setProperty("--x", `${(e.clientX - r.left) / r.width * 100}%`);
  });
  document.addEventListener("pointerout", e => { const b = e.target.closest?.(".btn"); if (b && !b.contains(e.relatedTarget)) b.style.removeProperty("--x"); });

  // ---- Page links fade to their target instead of scrolling past everything
  const cut = async y => {
    const el = $("cut"), go = () => scrollTo({ top: y(), behavior: "instant" });
    if (still.matches || !el.animate) return go();
    el.style.visibility = "visible";
    await el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-in-out", fill: "forwards" }).finished;
    go();
    await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 80, easing: "ease-in-out", fill: "forwards" }).finished;
    el.style.visibility = "";
  };
  const spot = id => id === "top" ? 0 : id === "work" ? Reel.yFor(0) + 2 : $(id).getBoundingClientRect().top + scrollY;
  document.addEventListener("click", e => {
    const a = e.target.closest?.("a[href^='#']"); if (!a || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute("href").slice(1); if (id !== "work" && !$(id)) return;
    e.preventDefault(); if (a.dataset.ask) pick(a.dataset.ask); const to = a.dataset.ask ? "brief-band" : id;
    history.replaceState(null, "", id === "top" ? location.pathname : "#" + id); cut(() => spot(to)).then(() => { if ("play" in a.dataset) Reel.play(); });
    if (a.classList.contains("skip")) { $(id).tabIndex = -1; $(id).focus({ preventScroll: true }); }
  });
  if (location.hash.length > 1) addEventListener("load", () => { const id = location.hash.slice(1); if (id === "work" || $(id)) scrollTo(0, spot(id)); });

  // ---- Sections below the reel rise into place once
  if (!still.matches) {
    const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
    document.querySelectorAll("section.band > *").forEach(el => { el.classList.add("rise"); io.observe(el); });
  }

  // ---- Player
  const player = $("player"), clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const controls = box => {
    const v = box.querySelector("video"), bar = box.querySelector("input"), [play, mute, full] = box.querySelectorAll(".bar button"), icon = (b, d) => b.querySelector("path").setAttribute("d", d);
    const draw = () => { if (!bar.isConnected) return; // the player was closed
      icon(play, v.paused ? "M7 4l13 8-13 8z" : "M6 4h4v16H6zM14 4h4v16h-4z"); play.setAttribute("aria-label", v.paused ? "Play" : "Pause");
      icon(mute, v.muted ? "M4 9v6h4l5 5V4L8 9zM16 9l5 6-1.4 1.2-5-6zM19.6 7.8L21 9l-5 6-1.4-1.2z" : "M4 9v6h4l5 5V4L8 9zM16 8.5a5 5 0 010 7l-1.2-1.3a3 3 0 000-4.4zM18.5 6a8.5 8.5 0 010 12l-1.3-1.4a6.5 6.5 0 000-9.2z"); mute.setAttribute("aria-label", v.muted ? "Unmute" : "Mute");
      const d = v.duration || 0; bar.value = d ? v.currentTime / d * 1000 : 0; bar.style.setProperty("--p", bar.value / 10 + "%"); bar.setAttribute("aria-valuetext", clock(v.currentTime)); box.querySelector("time").textContent = `${clock(v.currentTime)} / ${clock(d)}`;
    };
    ["play", "pause", "timeupdate", "volumechange", "loadedmetadata"].forEach(n => v.addEventListener(n, draw)); draw();
    const flip = () => v.paused ? v.play() : v.pause();
    play.onclick = v.onclick = flip; mute.onclick = () => { v.muted = !v.muted; }; bar.oninput = () => { v.currentTime = bar.value / 1000 * (v.duration || 0); };
    full.onclick = () => document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen ? box.requestFullscreen() : v.webkitEnterFullscreen?.();
  };
  document.addEventListener("click", e => {
    const b = e.target.closest?.("[data-watch]"); if (!b) return;
    const w = WORK[b.dataset.watch], id = Reel.videoId(w.youtube);
    $("screenbox").className = w.tall ? "tall" : "";
    $("screenbox").innerHTML = id
      ? `<iframe title="${esc(w.title)}" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&start=${w.start | 0}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
      : `<video autoplay playsinline src="${esc(w.video.replace("/upload/", "/upload/vc_h264,q_auto/"))}"></video><div class="bar"><button type="button" data-do="play" aria-label="Pause"><svg viewBox="0 0 24 24"><path/></svg></button><input type="range" min="0" max="1000" value="0" aria-label="Position"><time>0:00</time><button type="button" data-do="mute" aria-label="Mute"><svg viewBox="0 0 24 24"><path/></svg></button><button type="button" data-do="full" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M4 9V4h5v2H6v3zM15 4h5v5h-2V6h-3zM6 15v3h3v2H4v-5zM18 15h2v5h-5v-2h3z"/></svg></button></div>`;
    if (!id) controls($("screenbox"));
    player.showModal(); Reel.hold(true);
  });
  $("shut").addEventListener("click", () => player.close());
  player.addEventListener("click", e => { if (e.target === player) player.close(); });
  player.addEventListener("close", () => { $("screenbox").innerHTML = ""; Reel.hold(false); });

  // ---- Contact
  // Email: phones open their mail app. Computers often have none set up, and then a mailto link does
  // nothing at all, so there the buttons open a new Gmail message. Other ways are listed below them.
  const touch = matchMedia("(hover: none) and (pointer: coarse)").matches, enc = encodeURIComponent;
  const MAIL = { app: (to, s, b) => `mailto:${to}?subject=${enc(s)}&body=${enc(b)}`, gmail: (to, s, b) => `https://mail.google.com/mail/?view=cm&fs=1&tf=1&to=${enc(to)}&su=${enc(s)}&body=${enc(b)}`, outlook: (to, s, b) => `https://outlook.live.com/mail/0/deeplink/compose?to=${enc(to)}&subject=${enc(s)}&body=${enc(b)}` };
  const aim = (a, url) => { a.href = url; if (/^https:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; } };
  const k = SITE.contact, wa = k.whatsapp && "https://wa.me/" + k.whatsapp.replace(/\D/g, ""), ways = [
    ["WhatsApp", wa, k.whatsapp], ["Email", k.email && MAIL[touch ? "app" : "gmail"](k.email, "New project", "Hi Shah,\n\n"), k.email],
    ["LinkedIn", /^https:/.test(k.linkedin) && k.linkedin, k.linkedin.replace(/^https:\/\/(www\.)?|\/$/g, "").replace("linkedin.com/in/", "")],
    ["Discord", "", k.discord && "@" + k.discord]];
  const LOOK = { // colour, deep colour, icon, what a click does
    WhatsApp: ["#5FD3C4", "#0B625E", "M12 3a9 9 0 00-7.7 13.6L3 21l4.5-1.2A9 9 0 1012 3zM9 7.5c.5 0 .8.2 1 .700l.600 1.5c.1.4 0 .700-.2 1l-.6.7c.7 1.3 1.7 2.2 3 2.8l.8-.8c.3-.3.6-.3 1-.2l1.5.7c.5.2.6.5.5 1-.2 1.2-1.3 1.9-2.5 1.7-3.4-.5-6.2-3.3-6.7-6.6C7.2 8.7 7.9 7.6 9 7.5z", "Chat now"],
    Email: ["#F2B632", "#A85518", "M3 5h18v2.2l-9 5.6-9-5.6zM3 9.5l9 5.6 9-5.6V19H3z", "Write to me"],
    LinkedIn: ["#86BCFF", "#1B3F9C", "M4 9h4v11H4zM6 3.5a2.2 2.2 0 110 4.4 2.2 2.2 0 010-4.4zM10 9h3.8v1.6c.7-1.2 2-1.9 3.5-1.9 2.7 0 3.7 1.8 3.7 4.6V20h-4v-5.9c0-1.4-.5-2.1-1.5-2.1s-1.5.8-1.5 2.1V20h-4z", "See my profile"],
    Discord: ["#B9A5FF", "#47319F", "M8.5 5L5 6.2C3.5 9 2.7 12.5 3 16.5L7 19l1.3-2.2h7.4L17 19l4-2.5c.3-4-.5-7.5-2-10.3L15.5 5l-.8 1.5H9.3zM9 10.3c.9 0 1.6.8 1.6 1.8S9.9 14 9 14s-1.6-.8-1.6-1.9.7-1.8 1.6-1.8zm6 0c.9 0 1.6.8 1.6 1.8S15.9 14 15 14s-1.6-.8-1.6-1.9.7-1.8 1.6-1.8z", "Copy username"] };
  const wave = n => { let s = ""; for (let i = 0; i < 40; i++) s += `<s style="--h:${(18 + 82 * Math.abs(Math.sin(i * 1.7 + n * 3) * Math.sin(i * .4 + n + 1))).toFixed(0)}%;--w:-${(i * .37 % 1).toFixed(2)}s"></s>`; return s; };
  $("ways").innerHTML = ways.filter(w => w[2]).map(([n, href, text], i) => {
    const [c, d, icon, act] = LOOK[n], inside = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg><span class="who"><b>${n}</b><span class="val">${esc(text)}</span></span><span class="act">${act}</span><span class="wave" aria-hidden="true">${wave(i)}</span>`;
    return `<li style="--k:${c};--d:${d}">${href ? `<a class="way" href="${esc(href)}"${/^https:/.test(href) ? ` target="_blank" rel="noopener"` : ""}>${inside}</a>` : `<button class="way" type="button" data-copy="${esc(text)}">${inside}</button>`}</li>`;
  }).join("");
  const time = () => { $("mytime").textContent = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date()); };
  time(); setInterval(time, 15000);
  $("ways").addEventListener("click", async e => {
    const b = e.target.closest("[data-copy]"); if (!b) return; const s = b.querySelector(".act");
    try { await navigator.clipboard.writeText(b.dataset.copy); s.textContent = "Copied"; setTimeout(() => { s.textContent = "Copy username"; }, 1800); } catch { getSelection().selectAllChildren(b.querySelector(".val")); }
  });
  $("b-types").insertAdjacentHTML("beforeend", TYPES.map((x, n) => `<label class="chip" style="--k:${x.colors[0]}"><input type="radio" name="type" id="b-${x.id}" value="${x.id}"${n ? "" : " checked"}><span>${esc(x.name)}</span></label>`).join(""));
  const picked = () => document.querySelector("#b-types :checked")?.value;
  function pick(id) { const r = $("b-" + id); if (r) { r.checked = true; r.dispatchEvent(new Event("input", { bubbles: true })); } }
  // The project text survives a reload. The name and email are never kept.
  const ids = ["b-what", "b-when", "b-link", "b-name", "b-from"];
  try { const o = JSON.parse(sessionStorage.brief || "{}"); ids.slice(0, 3).forEach(i => { if (o[i]) $(i).value = o[i]; }); if (o.type && $("b-" + o.type)) $("b-" + o.type).checked = true; } catch {}
  const write = () => {
    const ty = picked(), [what, when, link, name] = ids.map(i => $(i).value.trim());
    $("b-out").textContent = [`Hi Shah, ${name ? `I’m ${name} and ` : ""}I’m looking for help with ${(type(ty) || TYPES[0]).ask}.`, what && `About it: ${what}`, when && `Needed in: ${when} ${when === "1" ? "day" : "days"}`, link && `Link: ${link}`].filter(Boolean).join("\n");
    $("brief-band").style.setProperty("--k", (type(ty) || TYPES[0]).colors[0]);
    if (wa) aim($("b-wa"), wa + "?text=" + enc($("b-out").textContent)); else $("b-wa")?.remove();
    if (k.email) { const to = [k.email, "New project: " + (type(ty) || TYPES[0]).name, $("b-out").textContent]; document.querySelectorAll("[data-mail]").forEach(a => aim(a, MAIL[a.dataset.mail](...to))); }
    $("b-say").textContent = $("b-note").textContent = ""; try { sessionStorage.brief = JSON.stringify({ type: ty, ...Object.fromEntries(ids.slice(0, 3).map(i => [i, $(i).value])) }); } catch {}
  };
  document.querySelectorAll(".othermail").forEach(p => {
    if (!k.email) return p.remove();
    p.innerHTML = `<span>Or use</span> ${touch ? `<a data-mail="gmail">Gmail</a>` : `<a data-mail="app">Mail app</a>`} <a data-mail="outlook">Outlook</a> <button type="button">Copy address</button>`;
    const b = p.querySelector("button"); b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(k.email); b.textContent = "Address copied"; } catch { b.textContent = k.email; } setTimeout(() => { b.textContent = "Copy address"; }, 2500); });
  });
  const digits = () => { const w = $("b-when"), v = w.value.replace(/\D/g, ""); if (v !== w.value) w.value = v; }; // days: numbers only
  const grow = () => { const t = $("b-what"); if (CSS.supports("field-sizing", "content")) return; t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }; // the box grows with the message
  $("brief").addEventListener("input", () => { digits(); grow(); write(); }); digits(); grow(); write();
  $("b-copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("b-out").textContent); $("b-say").textContent = "Copied. Paste it into Discord or anywhere else."; }
    catch { getSelection().selectAllChildren($("b-out")); $("b-say").textContent = "Selected. Press copy on your device."; }
  });
  // Sending goes to worker.js, which emails the message.
  const opened = Date.now();
  $("brief").addEventListener("submit", async e => {
    e.preventDefault(); const b = $("b-send"), note = $("b-note"); if (b.disabled) return;
    const say = (text, bad) => { note.textContent = text; note.classList.toggle("bad", !!bad); };
    b.disabled = true; b.textContent = "Sending"; say("");
    try {
      const [what, when, link, name, email] = ids.map(i => $(i).value.trim());
      const res = await fetch("/api/message", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: type(picked())?.name, what, when, link, name, email, site: $("b-site").value, took: Date.now() - opened }), signal: AbortSignal.timeout?.(20000) });
      const out = await res.json().catch(() => ({})); if (!res.ok || !out.ok) throw new Error(out.error || "");
      ["b-what", "b-when", "b-link"].forEach(i => { $(i).value = ""; }); grow(); write(); say(`Sent. I’ll reply to ${email}.`);
    } catch (err) { say((err.name === "Error" && err.message) || "That didn’t send. Please try again, or use WhatsApp or email.", true); }
    b.disabled = false; b.textContent = "Send message";
  });
}
