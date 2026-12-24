// "Scan ID" buttons: read the QR on a BSG ID card with this device's camera (same BSG ID rule as the app).
(function () {
  const bsgFrom = raw => (/BSG\d{9}/.exec(String(raw || "").toUpperCase()) || [null])[0];
  if (typeof module !== "undefined") { module.exports = { bsgFrom }; return; }

  let run = 0, stream = null, box = null;

  function stop() {
    run++;
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
    if (box) box.remove();
    box = null;
  }

  function loadJsQR() {
    return window.jsQR ? Promise.resolve() : new Promise((ok, bad) => {
      const s = document.createElement("script");
      s.src = "jsQR.js"; s.onload = ok; s.onerror = () => { s.remove(); bad(new Error("decoder")); };
      document.head.appendChild(s);
    });
  }

  async function reader() {
    try {
      if (window.BarcodeDetector && (await BarcodeDetector.getSupportedFormats()).includes("qr_code")) {
        const d = new BarcodeDetector({ formats: ["qr_code"] });
        return async v => ((await d.detect(v))[0] || {}).rawValue;
      }
    } catch (e) { /* use jsQR instead */ }
    await loadJsQR();
    const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    return async v => {
      const k = Math.min(1, 1000 / Math.max(v.videoWidth, v.videoHeight));
      c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
      g.drawImage(v, 0, 0, c.width, c.height);
      const q = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      return q && q.data;
    };
  }

  async function scan(done) {
    stop();
    const mine = ++run;
    box = document.createElement("div");
    box.style.cssText = "position:fixed;inset:0;z-index:50;background:rgba(10,16,32,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;color:#fff;text-align:center";
    const msg = document.createElement("div"), video = document.createElement("video"), cancel = document.createElement("button");
    msg.textContent = "Opening the camera…";
    video.muted = true; video.playsInline = true;
    video.style.cssText = "max-width:100%;max-height:65vh;border-radius:12px";
    cancel.type = "button"; cancel.className = "btn"; cancel.textContent = "Cancel"; cancel.onclick = stop;
    box.append(msg, video, cancel);
    document.body.appendChild(box);

    const fail = m => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.remove(); msg.textContent = m; cancel.textContent = "Close"; };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fail("This browser cannot open the camera. Type the BSG ID instead.");
    let s;
    try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } } }); }
    catch (e) {
      if (mine !== run) return;
      return fail(e && e.name === "NotAllowedError" ? "Camera permission was refused. Allow the camera for this site, or type the BSG ID." : "No camera is available. Type the BSG ID instead.");
    }
    if (mine !== run) { s.getTracks().forEach(t => t.stop()); return; }
    stream = s;
    let read;
    try { video.srcObject = s; await video.play(); read = await reader(); }
    catch (e) { if (mine === run) fail("Could not start the scanner. Type the BSG ID instead."); return; }
    if (mine !== run) return;
    msg.textContent = "Hold the QR on the ID card in front of the camera";

    let warned = false;
    const tick = async () => {
      if (mine !== run) return;
      let raw = null;
      try { if (video.videoWidth) raw = await read(video); } catch (e) { /* try the next frame */ }
      if (mine !== run) return;
      const id = bsgFrom(raw);
      if (id) { stop(); done(id); return; }
      if (raw && !warned) { warned = true; msg.textContent = "That QR has no BSG ID. Show the QR on the BSG ID card."; }
      setTimeout(tick, 200);
    };
    tick();
  }

  // where a BSG ID is typed, and what happens after a scan
  const then = {
    bsg: () => document.getElementById("pin").focus(),
    cid: () => document.getElementById("cfind").click(),
    fxid: () => document.getElementById("fxfind").click(),
    abid: () => document.getElementById("abname").focus(),
    abq: () => {}
  };
  Object.keys(then).forEach(key => {
    const input = document.getElementById(key);
    if (!input) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.textContent = "Scan ID"; b.id = "scan-" + key;
    if (key === "bsg") b.style.cssText = "width:100%;margin-top:6px";
    b.onclick = () => scan(id => {
      input.value = id;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      then[key]();
    });
    input.after(document.createTextNode(" "), b);
  });
  addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
})();
