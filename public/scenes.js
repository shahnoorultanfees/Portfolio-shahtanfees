/* Drawn scenes. Each one is a pure function of t (0 to 1), drawn on a
   1600 x 900 stage, so moving the playhead really scrubs it. */
const INK = "#17161b";
const SCENES = (() => {
  const TAU = Math.PI * 2;
  const ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x));
  const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const box = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const dot = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const poly = (g, pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill(); };
  const line = (g, pts, w, s) => { g.strokeStyle = s; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); pts.forEach(p => g.lineTo(p[0], p[1])); g.stroke(); };
  const fade = (g, a, b, y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };

  return {
    documentary(g, t, [c, d, l]) {
      g.fillStyle = fade(g, c, l, 0, 620); g.fillRect(0, 0, 1600, 900);
      dot(g, 1020 - t * 60, 470 - t * 250, 112, "#fff");
      const ridge = (base, amp, f, sh, col) => {
        g.fillStyle = col; g.beginPath(); g.moveTo(0, 900);
        for (let x = 0; x <= 1600; x += 16) { const u = (x + sh) * f; g.lineTo(x, base - amp * (Math.sin(u) + .5 * Math.sin(u * 2.3 + 1) + .22 * Math.sin(u * 5.1))); }
        g.lineTo(1600, 900); g.fill();
      };
      ridge(520, 70, .0042, 200 + t * 40, "#E59A3A");
      ridge(610, 62, .0050, 900 + t * 90, "#C8742A");
      ridge(700, 50, .0046, 300 + t * 170, d);
      ridge(790, 26, .0030, 480 + t * 60, INK);
      // operator and tripod
      const x = 400, y = 772;
      line(g, [[x + 95, y - 150], [x + 55, y + 30]], 9, INK); line(g, [[x + 95, y - 150], [x + 98, y + 30]], 9, INK); line(g, [[x + 95, y - 150], [x + 142, y + 30]], 9, INK);
      box(g, x + 50, y - 212, 100, 62, 8, INK); poly(g, [[x + 148, y - 196], [x + 190, y - 210], [x + 190, y - 152], [x + 148, y - 166]], INK);
      dot(g, x, y - 208, 30, INK); box(g, x - 38, y - 172, 72, 120, 26, INK);
      line(g, [[x + 10, y - 140], [x + 50, y - 128], [x + 72, y - 160]], 20, INK);
      line(g, [[x - 16, y - 70], [x - 24, y + 40]], 26, INK); line(g, [[x + 14, y - 70], [x + 24, y + 40]], 26, INK);
      for (let i = 0; i < 5; i++) { const bx = 640 + i * 62 + t * 220, by = 210 + rnd(i) * 80, w = 12 + 8 * Math.sin(t * 40 + i); line(g, [[bx - 22, by - w], [bx, by], [bx + 22, by - w]], 5, INK); }
    },
    music(g, t, [c, d, l]) {
      g.fillStyle = fade(g, d, "#4d0b28", 0, 900); g.fillRect(0, 0, 1600, 900);
      const beat = Math.pow(1 - (t * 12) % 1, 2);
      [180, 560, 1040, 1420].forEach((x, i) => {
        const a = Math.sin(t * 7 + i * 1.6) * 330; g.globalAlpha = .3;
        poly(g, [[x - 14, 0], [x + 14, 0], [x + a + 190, 900], [x + a - 190, 900]], i % 2 ? c : l); g.globalAlpha = 1;
        box(g, x - 34, -10, 68, 46, 8, INK);
      });
      dot(g, 800, 410, 262 + beat * 34, c);
      const s = Math.sin(t * 12) * 12;
      g.save(); g.translate(800 + s, 0);
      poly(g, [[-172, 900], [-150, 560], [-86, 486], [86, 486], [150, 560], [172, 900]], INK);
      box(g, -34, 420, 68, 90, 20, INK); dot(g, 0, 362, 82, INK);
      g.beginPath(); g.ellipse(0, 330, 90, 62, 0, Math.PI, TAU); g.fillStyle = INK; g.fill(); box(g, -10, 318, 132, 18, 9, INK);
      line(g, [[128, 580], [226, 520], [104, 424]], 52, INK);
      line(g, [[112, 432], [66, 398]], 24, l); dot(g, 58, 392, 25, l);
      line(g, [[-128, 580], [-262, 470 - beat * 40], [-292, 318 - beat * 60]], 50, INK);
      g.restore();
      for (let i = 0; i < 19; i++) { const x = i * 90 - 10, y = 850 - rnd(i) * 46 - Math.abs(Math.sin(t * 19 + i)) * 20; dot(g, x, y, 46, "#2a0818"); box(g, x - 60, y + 34, 120, 160, 40, "#2a0818"); if (i % 4 == 1) line(g, [[x + 40, y + 60], [x + 58, y - 110]], 24, "#2a0818"); }
    },
    podcast(g, t, [c, d, l]) {
      g.fillStyle = c; g.fillRect(0, 0, 1600, 900);
      box(g, 430, 90, 740, 470, 24, l);
      for (let i = 0; i < 27; i++) { const h = 24 + 300 * Math.abs(Math.sin(i * .9 + t * 13) * Math.sin(i * .37 + t * 5)); box(g, 474 + i * 24.6, 325 - h / 2, 13, h, 6, i / 27 < t ? d : "#a998ee"); }
      g.fillStyle = d; g.fillRect(0, 730, 1600, 170); g.fillStyle = INK; g.fillRect(0, 730, 1600, 14);
      const mic = (x, f, talk) => {
        g.save(); g.translate(x, 0); g.scale(f, 1);
        line(g, [[-330, 730], [-300, 430], [-60, 270 + talk]], 20, INK); dot(g, -300, 430, 24, INK); box(g, -390, 700, 130, 34, 8, INK);
        line(g, [[-60, 270 + talk], [0, 330 + talk]], 16, INK);
        g.translate(20, 420 + talk); g.rotate(-.32);
        box(g, -72, -120, 144, 250, 66, INK); box(g, -56, -104, 112, 118, 52, "#8b8794");
        for (let i = 0; i < 5; i++) line(g, [[-46, -76 + i * 19], [46, -76 + i * 19]], 5, INK);
        box(g, -72, 30, 144, 16, 0, c); dot(g, 0, 88, 11, "#ff5247"); g.restore();
      };
      mic(330, 1, Math.sin(t * 20) * 5); mic(1270, -1, Math.cos(t * 17) * 5);
      box(g, 740, 640, 120, 100, 14, "#fff"); g.strokeStyle = "#fff"; g.lineWidth = 16; g.beginPath(); g.arc(866, 686, 28, -1.4, 1.4); g.stroke();
      for (let i = 0; i < 2; i++) { g.strokeStyle = "#fff"; g.lineWidth = 7; g.beginPath(); for (let y = 0; y < 60; y += 6) g.lineTo(778 + i * 40 + Math.sin(y * .12 + t * 24 + i) * 8, 622 - y); g.stroke(); }
    },
    clipsX: t => 330 + 940 * ease(t),
    clips(g, t, [c, d, l], tall) {
      g.fillStyle = fade(g, c, l, 0, 800); g.fillRect(0, 0, 1600, 900);
      for (let i = 0; i < 4; i++) { const x = (i * 470 + 120 - t * 60), y = 130 + rnd(i + 3) * 130; dot(g, x, y, 44, "#fff"); dot(g, x + 54, y - 20, 58, "#fff"); dot(g, x + 116, y + 4, 42, "#fff"); box(g, x - 40, y, 198, 46, 23, "#fff"); }
      const plat = (x, y, w) => { box(g, x, y, w, 950 - y, 12, d); box(g, x, y, w, 40, 12, "#1ba597"); };
      plat(-40, 720, 520); plat(560, 610, 300); plat(930, 690, 260); plat(1260, 560, 400);
      const px = SCENES.clipsX(t), seg = [[330, 720], [710, 610], [1060, 690], [1270, 560]];
      let k = 0; while (k < 2 && px > seg[k + 1][0]) k++;
      const u = Math.min(1, (px - seg[k][0]) / (seg[k + 1][0] - seg[k][0])), py = seg[k][1] + (seg[k + 1][1] - seg[k][1]) * u - Math.sin(u * Math.PI) * 180;
      [[520, 440], [885, 420], [1165, 400]].forEach(([x, y]) => { if (x > px) { dot(g, x, y, 32, "#f7c62f"); box(g, x - 6, y - 16, 12, 32, 5, "#b87f0a"); } });
      g.save(); g.translate(px, py - 62); g.rotate(Math.sin(u * Math.PI) * .22);
      box(g, -40, 34, 30, 30, 8, INK); box(g, 10, 34, 30, 30, 8, INK); box(g, -62, -62, 124, 112, 26, "#ff6a4d"); box(g, -62, -62, 124, 34, 16, INK);
      dot(g, 8, -6, 15, "#fff"); dot(g, 44, -6, 13, "#fff"); dot(g, 13, -6, 7, INK); dot(g, 48, -6, 7, INK); g.restore();
      if (tall) return;
      const fx = Math.max(240, Math.min(1360, px)), w = 470;
      g.fillStyle = "rgba(23,22,27,.62)"; g.fillRect(0, 0, fx - w / 2, 900); g.fillRect(fx + w / 2, 0, 1600, 900);
      g.strokeStyle = "#fff"; g.lineWidth = 10; g.strokeRect(fx - w / 2, 32, w, 836);
    },
    edits(g, t, [c, d, l]) {
      const n = Math.min(9, Math.floor(t * 10)), u = 1 - Math.pow(1 - (t * 10 - n), 3);
      const [b, f] = [[c, INK], [INK, l], [l, d], [d, c], ["#fff", INK]][n % 5];
      g.fillStyle = b; g.fillRect(0, 0, 1600, 900);
      g.save(); g.translate(800, 450); g.rotate((1 - u) * (n % 2 ? -1.4 : 1.4)); const z = 1.7 - .7 * u; g.scale(z, z);
      if (n % 5 == 0) for (let i = 4; i > 0; i--) dot(g, 0, 0, i * 85, i % 2 ? b : f);
      if (n % 5 == 1) { const p = []; for (let i = 0; i < 24; i++) { const r = i % 2 ? 170 : 370, a = i * TAU / 24; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, p, f); }
      if (n % 5 == 2) for (let i = 0; i < 4; i++) box(g, -330 + i * 175, -330 + i * 45, 130, 660 - i * 90, 0, f);
      if (n % 5 == 3) { poly(g, [[-380, -300], [0, 0], [-380, 300]], f); poly(g, [[0, -300], [380, 0], [0, 300]], f); }
      if (n % 5 == 4) for (let i = 0; i < 16; i++) (i + (i >> 2)) % 2 || box(g, -320 + i % 4 * 160, -320 + (i >> 2) * 160, 160, 160, 0, f);
      g.restore();
    },
    ai(g, t, [c, d, l]) {
      g.fillStyle = l; g.fillRect(0, 0, 1600, 900);
      const k = ease(t * 1.35), look = Math.sin(t * 9) * 60 * k; g.fillStyle = d; g.beginPath();
      const c0 = g.canvas, half = c0.width / Math.max(c0.width / 1600, c0.height / 900) / 2 + 14; // dots outside a narrow screen are skipped
      for (let j = 0; j < 38; j++) for (let i = 0; i < 67; i++) {
        if (Math.abs(i * 24 + 8 - 800) > half) continue;
        const x = i * 24 + 8, y = j * 24 + 6, X = (x - 800) / 620, Y = (y - 470) / 300, lid = 1 - X * X;
        let v = .1;
        if (Math.abs(X) < 1.08) {
          const e = Math.abs(Y) - lid * .95;
          if (Math.abs(e) < .1) v = 1; else if (e < 0) {
            const r = Math.hypot(x - 800 - look, y - 470); v = r < 92 ? 1 : r < 228 ? .56 + .2 * Math.sin(Math.atan2(y - 470, x - 800 - look) * 18) : r < 252 ? .95 : .03;
            if (Math.hypot(x - 850 - look, y - 410) < 38) v = 0;
          } else if (Y < 0 && Math.abs(-Y - lid * .8 - .52) < .11 && Math.abs(X) < .92) v = .8;
        }
        const r = 13.4 * Math.sqrt(Math.max(0, v * k + rnd(i * 71 + j * 13 + Math.floor(t * 30)) * (1 - k))); if (r > .6) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
      }
      g.fill();
    },
    design(g, t, [c, d, l]) {
      g.fillStyle = c; g.fillRect(0, 0, 1600, 900);
      g.strokeStyle = "rgba(95,101,12,.35)"; g.lineWidth = 2; for (let i = 1; i < 16; i++) { g.beginPath(); g.moveTo(i * 100, 0); g.lineTo(i * 100, 900); g.moveTo(0, i * 100 - 50); g.lineTo(1600, i * 100 - 50); g.stroke(); }
      dot(g, 1130, 300, 190, "#ff6a4d"); g.fillStyle = "#fff"; g.fillRect(400, 450, 300, 300);
      const k = ease(t * 1.5), p = [[1010, 240], [930, 120, 610, 110, 600, 300], [590, 480, 1020, 420, 1010, 610], [1000, 800, 660, 790, 580, 660]];
      const path = () => { g.beginPath(); g.moveTo(...p[0]); p.slice(1).forEach(q => g.bezierCurveTo(...q)); };
      g.lineCap = "butt"; g.strokeStyle = INK; g.lineWidth = 128; g.setLineDash([1500 * k, 3000]); path(); g.stroke(); g.setLineDash([]);
      g.strokeStyle = c; g.lineWidth = 4; path(); g.stroke();
      const H = (a, b) => { line(g, [a, b], 4, d); dot(g, b[0], b[1], 12, "#fff"); g.strokeStyle = d; g.lineWidth = 4; g.stroke(); };
      const w = Math.sin(t * 8) * 14;
      H([600, 300], [610 - w, 110]); H([600, 300], [590 + w, 480]); H([1010, 610], [1020 + w, 420]); H([1010, 610], [1000 - w, 800]);
      [[1010, 240], [600, 300], [1010, 610], [580, 660]].forEach(([x, y]) => { g.fillStyle = "#fff"; g.fillRect(x - 15, y - 15, 30, 30); g.strokeStyle = d; g.lineWidth = 5; g.strokeRect(x - 15, y - 15, 30, 30); });
    },
  };
})();

function drawScene(canvas, id, t, colors, tall) {
  const w = canvas.clientWidth, h = canvas.clientHeight, r = Math.min(document.documentElement.classList.contains("lite") ? .6 : innerWidth < 761 ? 1 : 2, devicePixelRatio || 1); if (!w || !h) return;
  const W = Math.round(w * r), H = Math.round(h * r); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  const g = canvas.getContext("2d"), s = Math.max(W / 1600, H / 900), half = W / s / 2;
  const cx = tall && id === "clips" ? Math.max(half, Math.min(1600 - half, SCENES.clipsX(t))) : 800;
  g.setTransform(s, 0, 0, s, W / 2 - cx * s, H / 2 - 450 * s); SCENES[id](g, t, colors, tall);
}
