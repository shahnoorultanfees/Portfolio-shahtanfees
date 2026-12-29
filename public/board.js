/* The graphic design panel: a poster built around one letter. Drag a point to
   reshape the letter, drag its body to move it, or pick another set of inks. */
{
  const board = document.getElementById("board");
  if (board) {
    const INKS = [["Lime", "#DCE34E", "#17161b", "#FF6A4D", "#fff"], ["Coral", "#FF8468", "#2A0818", "#1B3F9C", "#FFE3DA"], ["Blue", "#1B3F9C", "#DCE34E", "#FF8FB8", "#86BCFF"], ["Paper", "#F8FAD2", "#0B625E", "#F2B632", "#FF8468"]];
    const phone = matchMedia("(max-width: 760px) and (orientation: portrait)").matches, box = phone ? [150, -10, 690, 620] : [-18, -12, 936, 624]; // phones get a closer crop, so the letter is bigger
    const P = [[640, 150], [580, 60, 350, 50, 340, 205], [330, 350, 650, 290, 640, 440], [630, 590, 380, 570, 325, 470]].flat();
    const anchors = [0, 6, 12, 18], arms = [[2, 0], [4, 6], [8, 6], [10, 12], [14, 12], [16, 18]], all = P.map((_, k) => k).filter(k => k % 2 === 0);
    let lines = ""; for (let i = -10; i < 26; i++) lines += `M${i * 60} -600V1200`; for (let i = -9; i < 20; i++) lines += `M-600 ${i * 60}H1500`;
    const spot = (i, big) => `<g data-i="${i}"${big ? ` tabindex="0" role="button" aria-label="Move point ${anchors.indexOf(i) + 1} with the arrow keys"` : ""}><circle class="hit" r="42"/>${big ? `<rect class="dotty" x="-13" y="-13" width="26" height="26"/>` : `<circle class="dotty" r="11"/>`}</g>`;
    board.innerHTML = `<svg viewBox="${box.join(" ")}" role="group" aria-label="Poster with the letter S"><path class="grid" d="${lines}"/><circle cx="700" cy="190" r="125" fill="var(--p3)"/><rect x="180" y="330" width="200" height="200" fill="var(--p4)"/><path class="stem"/><path class="spine"/>${arms.map(() => `<line class="arm"/>`).join("")}<path class="body"/>${arms.map(a => spot(a[0])).join("")}${anchors.map(i => spot(i, true)).join("")}</svg>
      <div class="inks"><span>Drag the S</span>${INKS.map((c, n) => `<button type="button" aria-label="${c[0]} inks" aria-pressed="${!n}" style="--p1:${c[1]};--p2:${c[2]}"><i></i></button>`).join("")}</div>`;
    const svg = board.querySelector("svg"), curves = [...svg.querySelectorAll(".stem,.spine,.body")], spots = [...svg.querySelectorAll("g")].map(el => ({ el, i: +el.dataset.i })), bars = [...svg.querySelectorAll(".arm")], swatches = [...board.querySelectorAll(".inks button")];
    let queued = false;
    const paint = () => {
      queued = false;
      const d = `M${P[0]} ${P[1]}C${P.slice(2, 8)}C${P.slice(8, 14)}C${P.slice(14, 20)}`; curves.forEach(c => c.setAttribute("d", d));
      bars.forEach((b, n) => { const [c, a] = arms[n]; b.setAttribute("x1", P[c]); b.setAttribute("y1", P[c + 1]); b.setAttribute("x2", P[a]); b.setAttribute("y2", P[a + 1]); });
      spots.forEach(s => s.el.setAttribute("transform", `translate(${P[s.i]} ${P[s.i + 1]})`));
    };
    const draw = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }; // once per frame, however fast the finger moves
    const [x0, y0] = [box[0] + 20, box[1] + 20], [x1, y1] = [box[0] + box[2] - 20, box[1] + box[3] - 20];
    const family = i => i === "all" ? all : anchors.includes(i) ? [i, ...arms.filter(a => a[1] === i).map(a => a[0])] : [i]; // an anchor carries its handles
    const shift = (i, from, dx, dy) => { // always measured from where the drag began, so the point stays under the finger
      const lead = i === "all" ? all : [i], xs = lead.map(k => from[k]), ys = lead.map(k => from[k + 1]);
      dx = Math.max(x0 - Math.min(...xs), Math.min(x1 - Math.max(...xs), dx)); dy = Math.max(y0 - Math.min(...ys), Math.min(y1 - Math.max(...ys), dy));
      family(i).forEach(k => { P[k] = from[k] + dx; P[k + 1] = from[k + 1] + dy; }); draw();
    };
    const ink = n => { INKS[n].slice(1).forEach((c, k) => svg.style.setProperty("--p" + (k + 1), c)); swatches.forEach((b, k) => b.setAttribute("aria-pressed", k === n)); };
    swatches.forEach((b, n) => b.addEventListener("click", () => ink(n)));

    // What a press picks up: the nearest point within a fingertip, otherwise the letter itself.
    const pick = (cx, cy, target, touch) => {
      const m = svg.getScreenCTM(), x = (cx - m.e) / m.a, y = (cy - m.f) / m.d, reach = (touch ? 26 : 16) / m.a; let i = null, best = reach;
      spots.forEach(s => { const q = Math.hypot(P[s.i] - x, P[s.i + 1] - y); if (q < best) { best = q; i = s.i; } });
      if (i === null && target.closest(".body,g")) i = "all";
      return i === null ? null : { i, x: cx, y: cy, k: 1 / m.a, from: [...P] };
    };
    let hold = null;
    const grab = (h, id) => { hold = h; h.id = id; svg.classList.add("held"); spots.forEach(s => s.el.classList.toggle("on", h.i === s.i)); };
    const drop = () => { hold = null; svg.classList.remove("held"); spots.forEach(s => s.el.classList.remove("on")); };
    const drag = (cx, cy) => shift(hold.i, hold.from, (cx - hold.x) * hold.k, (cy - hold.y) * hold.k);
    // Touch is handled with touch events: stopping the first one is the only way every
    // phone agrees to drag here instead of scrolling. A swipe beside the letter still scrolls.
    svg.addEventListener("touchstart", e => { if (hold) return e.preventDefault(); const t = e.changedTouches[0], h = pick(t.clientX, t.clientY, e.target, true); if (h) { e.preventDefault(); grab(h, t.identifier); } }, { passive: false });
    svg.addEventListener("touchmove", e => { if (!hold) return; e.preventDefault(); const t = [...e.touches].find(t => t.identifier === hold.id); if (t) drag(t.clientX, t.clientY); }, { passive: false });
    ["touchend", "touchcancel"].forEach(n => svg.addEventListener(n, e => { if (hold && [...e.changedTouches].some(t => t.identifier === hold.id)) drop(); }));
    svg.addEventListener("pointerdown", e => { if (e.pointerType === "touch" || e.button) return; const h = pick(e.clientX, e.clientY, e.target, false); if (h) { grab(h, e.pointerId); svg.setPointerCapture(e.pointerId); } });
    svg.addEventListener("pointermove", e => { if (hold && e.pointerType !== "touch" && e.pointerId === hold.id) drag(e.clientX, e.clientY); });
    ["pointerup", "pointercancel"].forEach(n => svg.addEventListener(n, e => { if (hold && e.pointerType !== "touch") drop(); }));
    spots.forEach(s => s.el.addEventListener("keydown", e => { const v = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (v) { e.preventDefault(); shift(s.i, [...P], ...v); } }));
    ink(0); paint();
  }
}
