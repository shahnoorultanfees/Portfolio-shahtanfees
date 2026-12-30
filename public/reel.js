/* The scrolling reel. Scroll position drives one timeline: first the preview
   grows to fill the page, then each kind of work shows its footage
   large, and the same videos glide into their frames without stopping. Scrolling decides what is on screen; the fades run at their own
   slow pace in the stylesheet, so they stay smooth however fast someone scrolls. */
const Reel = (() => {
  const $ = id => document.getElementById(id), root = document.documentElement;
  const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = x => (x = clamp(x), x * x * (3 - 2 * x)), mix = (a, b, k) => a + (b - a) * k;
  const videoId = u => (String(u).match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/) || [])[1];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 760px) and (orientation: portrait)");
  let SEG = 1.5;                         // screens of scroll per kind of work
  const total = TYPES.reduce((n, x) => n + x.seconds, 0), starts = []; TYPES.reduce((n, x, i) => (starts[i] = n, n + x.seconds), 0);
  const stage = $("stage"), view = $("view"), lane = $("lane"), strip = $("strip"), screen = $("screen"), lower = $("lower"), foot = $("foot"), slot = $("slot");
  const locate = at => { let i = TYPES.length - 1; while (i && at < starts[i]) i--; return [i, clamp((at - starts[i]) / TYPES[i].seconds, 0, .9999)]; };

  // ---- Build timeline and panels
  $("ruler").innerHTML = Array.from({ length: Math.ceil(total / 5) }, (_, i) => `<span style="left:${i * 500 / total}%">${i * 5}s</span>`).join("");
  $("clips").innerHTML = TYPES.map((x, n) => {
    let bars = ""; for (let i = 0; i < 48; i++) { const h = 4 + 36 * Math.abs(Math.sin(i * 1.7 + n * 3) * Math.sin(i * .31 + n)); bars += `M${i * 4 + 1} ${22 - h / 2}h2v${h}h-2z`; }
    return `<div class="clip" style="flex:${x.seconds} 1 0;--k:${x.colors[0]};--d:${x.colors[1]}"><b>${esc(x.name)}</b><svg viewBox="0 0 192 44" preserveAspectRatio="none" aria-hidden="true"><path d="${bars}"/></svg></div>`;
  }).join("");
  // Phones get smaller files, and both views of a clip share one file, so it is downloaded once.
  const phone = small.matches, net = navigator.connection || {}, thrifty = net.saveData || /2g|3g/.test(net.effectiveType || ""), MP4 = t => phone ? `vc_h264,q_auto:eco,w_${t ? thrifty ? 360 : 480 : 720}` : `vc_h264,q_auto,w_${t ? 540 : 1280}`, PIC = t => `f_auto,q_auto,w_${t ? phone ? 480 : 540 : phone ? 720 : 1280}`;
  const cloud = (u, how, jpg) => { u = u.replace("/upload/", `/upload/${how}/`); return jpg ? u.replace(/\.\w+$/, ".jpg") : u; };
  $("panels").innerHTML = TYPES.map(x => {
    const mine = WORK.filter(w => w.type === x.id), tall = !!mine[0]?.tall, list = mine.filter(w => !!w.tall === tall).slice(0, tall ? 3 : 1), ref = list.find(w => w.reference);
    return `<article class="panel${tall ? " tall" : ""}${list.some(w => w.video) ? " own" : ""}" style="--k:${x.colors[0]};--d:${x.colors[1]}"><div class="copy"><h2>${esc(x.name)}</h2><p>${esc(x.text)}</p>${ref ? `<p class="credit">Style reference: video by ${esc(ref.reference)}, not my work.</p>` : ""}<p class="acts"><a class="btn" href="#contact" data-ask="${x.id}">Start one like this</a></p></div><div class="screens">${x.id === "design" && !list.length ? `<div class="board" id="board"></div>` : list.map(w => {
      const id = videoId(w.youtube), s = w.start || 0;
      return `<button class="shot" type="button" data-watch="${WORK.indexOf(w)}"${id ? ` data-yt="${id}" data-from="${s}"` : ""} aria-label="Watch ${esc(w.title)}"><img alt="${esc(`${w.title}: ${x.name.toLowerCase()}`)}" data-src="${id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : esc(cloud(w.video, `so_${s + 1},${PIC(tall)}`, true))}">${id ? "" : `<video muted loop playsinline preload="none" src="${esc(cloud(w.video, `so_${s},du_${(w.end || s + 10) - s},${MP4(tall)}`))}"></video>`}<span class="tag"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg><span>${esc(w.title)}</span></span></button>`;
    }).join("")}</div></article>`;
  }).join("");
  const panels = [...document.querySelectorAll(".panel")].map(el => ({ el, own: el.classList.contains("own"), row: el.querySelector(".screens"), shots: [...el.querySelectorAll(".shot")], g: 0, base: null })); // own: has footage of its own, g: 0 large, 1 in its frame
  const clips = [...document.querySelectorAll(".clip")];
  document.querySelectorAll(".shot video").forEach(v => { v.muted = true; v.style.opacity = 0; v.addEventListener("playing", () => { v.style.opacity = 1; }); });

  // Pictures load for the section on screen and the ones beside it, not for the whole page.
  const near = i => [i, i + 1, i - 1].forEach(n => { const k = (n + TYPES.length) % TYPES.length; panels[k].el.querySelectorAll("img[data-src]").forEach(m => { m.src = m.dataset.src; m.removeAttribute("data-src"); }); });

  // Weak phones and computers get lighter motion: from the start when they say so, or once scrolling turns out slow.
  let lite = false, slow = 0; const lighten = () => { lite = true; root.classList.add("lite"); };
  if (navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 4 || net.saveData) lighten();
  const pace = dt => { if (lite) return; slow = Math.max(0, slow + (dt > .03 ? 1 : -.5)); if (slow > 24) lighten(); };

  // The browser bar on Android takes the colour of the page under it.
  const bar = document.querySelector("meta[name=theme-color]"), tint = () => { bar.content = stage.classList.contains("playing") ? INK : TYPES[Math.max(now, 0)].colors[0]; };

  // ---- State
  let auto = 4.5, playing = !still.matches, seen = true, held = false, last = 0, pos = scrollY, key = "", now = -1, live = "", settle, atTop = true, tall = 0, box = null, bars = null;
  const vh = () => stage.offsetHeight, yOf = (i, u) => vh() * (1 + (i + u) * SEG), yFor = at => yOf(...locate(at));
  const size = () => { const was = tall && scrollY > tall ? (scrollY - tall) / (tall * SEG) : -1; tall = vh(); SEG = small.matches ? 1.25 : 1.5; $("reel").style.height = tall * (2.25 + TYPES.length * SEG) + "px"; key = ""; box = bars = null; panels.forEach(p => { p.base = null; }); if (was >= 0 && was < TYPES.length) { scrollTo(0, tall * (1 + was * SEG)); pos = mine = scrollY; } }; // turning the phone keeps your place
  const rail = () => bars ||= { L: strip.offsetWidth, W: lane.clientWidth }, moves = () => rail().L > rail().W + 1;
  lane.setAttribute("aria-valuemax", total);

  const icon = () => { $("play").setAttribute("aria-label", playing ? "Pause" : "Play"); $("playicon").setAttribute("d", playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"); };
  const setPlay = v => { playing = v; icon(); if (v) { touched = -1e4; live = ""; key = ""; } else mixer(); };
  // The playhead moves by itself: it plays up to the videos of a section, then follows the video
  // being heard, then moves on. Any scroll takes over at once and playback picks up a moment later.
  let run = 0, runOn = -1, clock = 0, leave = false, finger = false, touched = -1e4, mine = scrollY, raf = 0;
  let swiped = 0; const hovers = matchMedia("(hover: hover)").matches;
  const REST = .84, takeOver = t => { const d = scrollY - mine; if (Math.abs(d) <= 2) return false; mine = scrollY; touched = t; leave = false; if (d < 0) run = 0; return true; };
  const advance = (t, dt) => {
    if (takeOver(t) || finger || t - touched < 900) return;
    const q = (scrollY - tall) / (tall * SEG), i = clamp(Math.floor(q), 0, TYPES.length - 1), u = q - i, end = i === TYPES.length - 1;
    if (u >= REST && !leave) { // the videos are on screen: follow the one being heard
      const p = panels[i], row = small.matches && p.shots.length > 1 ? p.shots.length : 1; // phones show a row of clips and play them in turn
      if (runOn !== i) { runOn = i; run = 0; clock = -1; p.byHand = false; }
      const s = panels[i].shots.includes(lead) ? lead : panels[i].shots[0], v = s && (video(s) || s.tube); let step = dt, long = 12;
      if (v && !v.dead) { step = clock < 0 ? 0 : v.currentTime - clock; clock = v.currentTime; if (step < 0 || step > .5) step = 0; long = clamp(v.duration || 10, 4, 14); }
      run += step / long / row;
      if (row > 1 && !p.byHand) { const s = p.shots[Math.floor(run * row) % row], el = s.parentElement; if (s !== lead && t - swiped > 700) { swiped = t; lead = s; mixer(); el.scrollTo({ left: (el.scrollWidth - el.clientWidth) * p.shots.indexOf(s) / (row - 1), behavior: "smooth" }); } }
      if (run >= 1) { run = 0; if (!end && !p.byHand && !(hovers && view.querySelector(".shot:hover,.board:hover,.shot:focus-visible,.board :focus-visible"))) { run = 1; leave = true; } }
      return;
    }
    if (u >= 1 && end) return;
    const y = Math.max(scrollY, 0) + carry + dt * tall * (q < 0 ? .6 : SEG * (leave ? .4 : .17)); carry = y - Math.floor(y); scrollTo(0, Math.floor(y)); mine = scrollY;
    if (leave && (scrollY - tall) / (tall * SEG) >= i + 1) { leave = false; run = 0; }
  };

  // Everything plays by itself with sound on, and one video is heard at a time: the hovered
  // one, or the centred one on phones. Browsers refuse sound before the first click or tap,
  // so until then the videos play silently and the first click anywhere starts the sound.
  let sound = true, blocked = false, lead = null;
  const label = () => { document.documentElement.classList.toggle("silent", sound && blocked); $("sound").setAttribute("aria-pressed", sound && !blocked); $("sound").lastElementChild.textContent = !sound ? "Sound off" : blocked ? "Tap for sound" : "Sound on"; };
  const units = () => live[0] === "p" ? panels[+live.slice(1)].shots : [], video = s => s.querySelector("video");
  const mixer = () => {
    const list = units(); if (!list.includes(lead)) lead = list[0];
    list.forEach(s => {
      const on = sound && !blocked && !held && s === lead, v = video(s); s.classList.toggle("heard", on && list.length > 1);
      if (v) { v.muted = !on; if (!playing || small.matches && s !== lead && !atTop) v.pause(); else if (v.paused && !held) v.play().catch(e => { if (e.name !== "NotAllowedError" || !on) return; blocked = true; label(); v.muted = true; v.play().catch(() => {}); }); }
      if (s.tube) { s.tube.sound(on); held || !playing ? s.tube.pause() : s.tube.play(); }
    });
  };
  let freed = false; // iPhones allow sound video by video, and only during a tap, so the first tap frees them all
  const setSound = v => { sound = v; blocked = false; label(); if (!freed && matchMedia("(pointer: coarse)").matches) { freed = true; stage.querySelectorAll("video").forEach(x => { if (x.paused) x.load(); }); } mixer(); };
  $("sound").addEventListener("click", () => setSound(blocked || !sound)); $("hear").addEventListener("click", () => setSound(true));
  ["click", "keydown", "touchend"].forEach(n => addEventListener(n, e => { if (blocked && !e.target.closest?.("#sound,#hear") && navigator.userActivation?.hasBeenActive !== false) setSound(sound); }));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else key = ""; });
  panels.forEach(p => p.shots.forEach(s => ["pointerenter", "focus"].forEach(n => s.addEventListener(n, e => { if (lead !== s && e.pointerType !== "touch") { lead = s; mixer(); } }))));
  panels.forEach(p => { const row = p.el.querySelector(".screens"); let t; row.addEventListener("touchstart", () => { p.byHand = true; }, { passive: true }); row.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => { // on phones, the centred one is heard
    const far = row.scrollWidth - row.clientWidth; if (!p.byHand || far < 8) return;
    lead = p.shots[Math.round(row.scrollLeft / far * (p.shots.length - 1))]; mixer(); }, 90); }, { passive: true }); });

  const GLIDE = 1.3; // seconds from large to framed
  const FADE = 1100; // a little longer than the fades in the stylesheet
  const stop = soft => { // a section that fades out goes silent at once, and stops when it is out of sight
    clearTimeout(settle);
    units().forEach(s => {
      const v = video(s), t = s.tube; s.tube = null; s.classList.remove("heard"); if (v) v.muted = true; t?.sound(false);
      const end = () => { if (v && (!soft || !units().includes(s))) v.pause(); t?.remove(); };
      if (soft && !still.matches) setTimeout(end, FADE); else end();
    });
    live = "";
  };
  const start = name => {
    if (live === name || document.hidden) return; stop(true); live = name; mixer(); if (!playing || held) return;
    if (!thrifty) { const n = +name.slice(1), next = panels[(n + 1) % panels.length].shots.map(video), here = panels[n].shots.map(video); (phone || lite ? [next[0], here[0]] : next.concat(here)).forEach(v => { if (v) v.preload = "auto"; }); }
    settle = setTimeout(() => units().forEach(s => {
      if (!s.dataset.yt || s.tube) return;
      s.tube = Tube({ id: s.dataset.yt, start: +s.dataset.from, onblocked: () => { if (sound && !blocked) { blocked = true; label(); } } }); s.insertBefore(s.tube.el, s.querySelector(".tag")); mixer();
    }), 450);
  };

  // One layer is on screen at a time: the drawn scene of a section, or its videos. A section with
  // footage of its own is a single layer: its videos start large, then glide into their frames.
  let layer = "", grown = -1;
  const turn = (name, i) => {
    if (name === layer) return; layer = name;
    const p = panels[i], large = name[0] === "c", film = !large || p.own;
    if (p.own && getComputedStyle(p.el).visibility === "hidden") { p.g = large ? 0 : 1; p.row.scrollLeft = 0; } // out of sight, so nothing to glide from
    p.el.classList.toggle("open", large); screen.classList.toggle("on", !film); panels.forEach((o, n) => o.el.classList.toggle("on", film && n === i));
  };
  // Puts a row of videos at its place between large (the whole picture fits the given box) and its frame.
  const place = (p, x, y, w, h, full) => {
    const e = ease(p.g); if (e === 1) { put(p.row, "transform", ""); return; }
    const a = p.shots[0], z = p.shots[p.shots.length - 1];
    const b = p.base ||= { x: p.row.offsetLeft, y: p.row.offsetTop, l: a.offsetLeft, t: a.offsetTop, w: z.offsetLeft + z.offsetWidth - a.offsetLeft, h: a.offsetHeight };
    const peek = full && small.matches && p.shots.length > 1, s = peek ? h / b.h : Math.min(w / b.w, h / b.h); // phones show the first clip large and the next one beside it
    const left = peek ? 0 : x + (w - b.w * s) / 2 - b.x - b.l * s, top = y + (h - b.h * s) / 2 - b.y - b.t * s;
    put(p.row, "transform", `translate(${mix(left, 0, e)}px,${mix(top, 0, e)}px) scale(${mix(s, 1, e)})`);
  };

  // Scrolling runs this every frame, so it measures the page only when its size changes and writes only what changed.
  const put = (el, k, v) => { if ((el._ ||= {})[k] !== v) { el._[k] = v; k === "text" ? el.textContent = v : k in el.style ? el.style[k] = v : el.setAttribute(k, v); } };
  const [line1, line2] = document.querySelectorAll("h1 span"), intro = $("intro"), fades = [...intro.querySelectorAll("p,figcaption")], code = $("code"), head = $("head");
  const show = () => {
    const H = tall, I = clamp(pos / H), q = clamp((pos - H) / (H * SEG), 0, TYPES.length - .0001), top = I < .02, k = ease((I - .05) / .95);
    if (top !== atTop) { atTop = top; mixer(); }
    let i, u, at;
    if (I >= 1) { i = Math.floor(q); u = q - i; if (runOn !== i) { run = 0; runOn = -1; } at = starts[i] + (u + (1 - u) * run) * TYPES[i].seconds; }
    else { at = top ? auto : auto * (1 - ease(I / .9)); [i, u] = I > .2 ? [0, 0] : locate(auto); }
    const id = [pos.toFixed(1), at.toFixed(3), H, panels[i].g].join(); if (id === key) return; key = id;
    const x = TYPES[i];

    // title page opens into the reel
    const grow = small.matches ? +(I > .55) : +k.toFixed(3); // phones resize the timeline once, not every frame
    if (grow !== grown) { grown = grow; stage.style.setProperty("--i", grow); box = null; panels[i].base = null; }
    if (stage.classList.contains("playing") !== I > .55) { stage.classList.toggle("playing", I > .55); tint(); }
    box ||= { V: view.getBoundingClientRect(), S: slot.getBoundingClientRect() };
    const { V, S } = box, W = V.width, h = V.height, w = mix(S.width, W, k), hh = mix(S.height, h, k), X = mix(S.left - V.left, 0, k), Y = mix(S.top - V.top, 0, k);
    [screen, foot].forEach(el => { put(el, "width", w + "px"); put(el, "height", hh + "px"); put(el, "transform", `translate(${X}px,${Y}px)`); put(el, "borderRadius", 6 * (1 - k) + "px"); });
    put(line1, "transform", `translateX(${-W * .9 * k}px)`); put(line2, "transform", `translateX(${-W * .55 * k}px)`);
    put(intro, "visibility", I >= 1 ? "hidden" : ""); fades.forEach(p => put(p, "opacity", String(clamp(1 - I * 3.2))));

    if (now !== i) { now = i; near(i); root.style.setProperty("--c", x.colors[0]); tint(); $("clipname").textContent = lower.textContent = x.name; clips.forEach((c, n) => c.classList.toggle("now", n === i)); }
    const name = (I >= 1 && u > .46 ? "p" : "c") + i, own = panels[i].own; turn(name, i);
    foot.classList.toggle("on", own && I < 1);
    if (own) { const p = panels[i]; p.el.classList.toggle("title", I < 1); if (p.el.inert !== I < 1) p.el.inert = I < 1; place(p, X, Y, w, hh, I >= 1); }
    lower.classList.toggle("on", name[0] === "c" && I > .8);
    if (name[0] === "c" && !own) drawScene(screen, x.id, I >= 1 ? Math.min(.999, u / .6) : u, x.colors);
    start(own ? "p" + i : name);

    // timeline
    const P = at / total, L = rail().L, two = n => String(n).padStart(2, "0");
    if (moves()) { const mid = rail().W / 2; put(strip, "transform", `translateX(${mid - P * L}px)`); put(head, "transform", `translateX(${mid}px)`); }
    else { put(strip, "transform", ""); put(head, "transform", `translateX(${P * L}px)`); }
    if (I < .4) put(code, "text", `00:00:${two(Math.floor(at))}:${two(Math.floor(at % 1 * 24))}`); // out of sight after that
    put(lane, "aria-valuenow", at.toFixed(0)); put(lane, "aria-valuetext", `${x.name}, ${Math.floor(at)} seconds`);
    view.dataset.at = at;
  };

  const tick = t => {
    if (!seen) return; const dt = Math.min(.1, (t - last) / 1000); last = t;
    if (playing && !held && !grab) {
      if (atTop) { auto += dt; if (auto >= (net.saveData ? TYPES[0].seconds : total)) auto = 0; }
      else advance(t, dt);
    } else takeOver(t);
    const to = scrollY; if (Math.abs(to - pos) > 1) pace(dt); pos = still.matches || Math.abs(to - pos) > tall * 1.2 || Math.abs(to - pos) < .5 ? to : pos + (to - pos) * (1 - Math.exp(-dt * (small.matches ? 14 : 8)));
    const p = panels[now], goal = layer[0] === "p" ? 1 : 0; if (p?.own && p.g !== goal) p.g = still.matches ? goal : clamp(p.g + (goal ? dt : -dt) / GLIDE);
    show(); raf = requestAnimationFrame(tick);
  };
  label();

  // ---- Controls
  let grab = null, carry = 0;
  const seek = v => { run = 0; leave = false; v = clamp(v, 0, total - .01); if (atTop) { auto = v; key = ""; } else { scrollTo(0, yFor(v)); pos = scrollY; } };
  const under = e => (e.clientX - strip.getBoundingClientRect().left) / strip.offsetWidth * total;
  $("play").addEventListener("click", () => setPlay(!playing));
  lane.addEventListener("pointerdown", e => { if (e.button) return; grab = { x: e.clientX, at: +view.dataset.at, moved: false }; lane.setPointerCapture(e.pointerId); if (!moves()) seek(under(e)); });
  lane.addEventListener("pointermove", e => { if (!grab) return; if (Math.abs(e.clientX - grab.x) > 4) grab.moved = true; if (!moves()) seek(under(e)); else if (grab.moved) seek(grab.at - (e.clientX - grab.x) / strip.offsetWidth * total); });
  // On phones, tapping a clip opens it.
  lane.addEventListener("pointerup", e => { if (grab && moves() && !grab.moved) { const [i] = locate(clamp(under(e), 0, total - .01)); if (atTop) seek(under(e)); else { run = 0; leave = false; scrollTo(0, yOf(i, REST)); pos = scrollY; } } grab = null; });
  lane.addEventListener("pointercancel", () => { grab = null; });
  lane.addEventListener("keydown", e => {
    const at = +view.dataset.at, v = { ArrowRight: at + .5, ArrowLeft: at - .5, ArrowUp: at + .5, ArrowDown: at - .5, PageUp: at + 5, PageDown: at - 5, Home: 0, End: total }[e.key];
    if (v !== undefined) { e.preventDefault(); seek(v); } else if (e.key === " ") { e.preventDefault(); setPlay(!playing); }
  });
  ["wheel", "touchmove"].forEach(n => addEventListener(n, () => { touched = performance.now(); leave = false; }, { passive: true }));

  addEventListener("touchstart", () => { finger = true; }, { passive: true }); ["touchend", "touchcancel"].forEach(n => addEventListener(n, e => { if (!e.touches.length) { finger = false; touched = performance.now(); } }, { passive: true }));

  new ResizeObserver(size).observe(stage); size(); icon(); show();
  document.fonts?.ready.then(() => { box = bars = null; panels.forEach(p => { p.base = null; }); key = ""; }); // the text may change height once its font is in
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (!seen) stop(); else if (!was) { last = performance.now(); key = ""; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } }).observe(stage);
  cancelAnimationFrame(raf); raf = requestAnimationFrame(t => { last = t; tick(t); });
  return { yFor, videoId, play: () => { setSound(true); if (!still.matches) setTimeout(() => setPlay(true), 120); }, sound: () => sound, hold: v => { held = v; stop(); key = ""; } };
})();
