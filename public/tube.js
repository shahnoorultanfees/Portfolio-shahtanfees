/* A YouTube video that starts by itself. It always starts silent, because browsers refuse
   to start one with sound, and sound is added once it runs. If a browser stops it for
   that, it goes on silently and tells the page. The still picture under it stays visible
   until it really plays, and for good if its owner does not allow embedding. */
function Tube({ id, start = 0, title = "", onblocked }) {
  const HOST = "https://www.youtube-nocookie.com", el = document.createElement("iframe");
  let state = -1, want = true, loud = false, isLoud = false, base = 0, at = 0, tries = 0, heardFrom = false;
  const send = m => el.contentWindow?.postMessage(JSON.stringify(m), HOST), tell = (func, ...args) => send({ event: "command", func, args, id: 1, channel: "widget" });
  const apply = () => { const on = loud && navigator.userActivation?.hasBeenActive !== false; if (on === isLoud) return; isLoud = on; tell(on ? "unMute" : "mute"); if (on) tell("setVolume", 100); };
  const hear = e => {
    if (e.source !== el.contentWindow || e.origin !== HOST) return; let m; try { m = JSON.parse(e.data); } catch { return; }
    if (!heardFrom) { heardFrom = true; tell("addEventListener", "onError"); tell("addEventListener", "onStateChange"); }
    if (m.event === "onError") { tube.dead = true; el.style.opacity = 0; return; }
    const i = m.info; if (!i || typeof i !== "object") return;
    if (i.duration) tube.duration = i.duration;
    if (typeof i.currentTime === "number") { base = i.currentTime; at = performance.now(); }
    if (typeof i.playerState === "number") { state = i.playerState; if (state === 1) { tries = 0; el.style.opacity = 1; el.classList.add("on"); apply(); } }
  };
  const watch = setInterval(() => {
    if (!heardFrom) return send({ event: "listening", id: 1, channel: "widget" });
    if (tube.dead || !want || state === 1 || state === 3 || ++tries < 2) return;
    if (isLoud && state === 2) { loud = false; onblocked?.(); } // stopped because of the sound
    isLoud = false; tell("mute"); tell("playVideo");
  }, 400);
  addEventListener("message", hear);
  Object.assign(el, { tabIndex: -1, title, allow: "autoplay; encrypted-media; picture-in-picture", referrerPolicy: "strict-origin-when-cross-origin" }); el.style.opacity = 0;
  el.src = `${HOST}/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&enablejsapi=1&loop=1&playlist=${id}&start=${start}&origin=${encodeURIComponent(location.origin)}`;
  const tube = {
    el, dead: false, duration: 0,
    get currentTime() { return base + (state === 1 ? (performance.now() - at) / 1000 : 0); }, get state() { return state; },
    sound(on) { loud = on; if (state === 1) apply(); },
    play() { if (!want) { want = true; tries = 0; tell("playVideo"); } }, pause() { if (want) { want = false; tell("pauseVideo"); } },
    remove() { clearInterval(watch); removeEventListener("message", hear); el.remove(); },
  };
  return tube;
}
