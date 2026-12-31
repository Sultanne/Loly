/*
 * Additive typewriter effect for the anniversary letter.
 * The existing paper text, music, and layout remain the source of truth.
 */
(() => {
  "use strict";
  const paper = document.getElementById("paper");
  const letter = document.getElementById("letter");
  if (!paper || !letter || paper.dataset.typewriterReady) return;
  const elements = [...paper.querySelectorAll("h3, p, .signature > span, .signature > strong, .signature > small")]
    .filter(el => el.textContent.trim());
  if (!elements.length) return;
  paper.dataset.typewriterReady = "true";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const openButton = document.getElementById("open-button");
  const soundtrack = document.getElementById("soundtrack");
  const musicButton = document.getElementById("music-button");
  let musicWasPlayed = !!(soundtrack && !soundtrack.paused);
  let musicUserChose = false;
  soundtrack?.addEventListener("play", () => { musicWasPlayed = true; });
  musicButton?.addEventListener("click", () => { musicUserChose = true; });

  const scene = document.createElement("figure");
  scene.className = "tw-scene";
  const image = new Image();
  image.src = "assets/typewriter-scene.webp";
  image.alt = "آلة كاتبة قديمة وورقة على طاولة خشبية بجانب شمعة";
  image.loading = "lazy";
  image.decoding = "async";
  scene.appendChild(image);
  image.addEventListener("error", () => scene.remove());

  const controls = document.createElement("div");
  controls.className = "tw-controls";
  const status = document.createElement("span");
  status.className = "tw-status";
  status.setAttribute("role", "status");
  status.textContent = "رسالتك على الآلة الكاتبة";
  const actions = document.createElement("div");
  actions.className = "tw-actions";
  const sound = document.createElement("button");
  sound.type = "button";
  sound.setAttribute("aria-pressed", "true");
  // sound.textContent = "صوت المفاتيح: تشغيل";
  const action = document.createElement("button");
  action.type = "button";
  action.className = "tw-action";
  action.textContent = "إظهار الرسالة";
  actions.append(sound, action);
  controls.append(status, actions);
  paper.before(scene, controls);

  // Audio is unlocked only from an intentional tap, including on iOS Safari.
  let audioContext, clickBuffer, soundOn = true, lastClick = 0;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) { sound.hidden = true; soundOn = false; }

  function unlockAudio() {
    if (!soundOn || !AudioContextClass) return;
    try {
      if (!audioContext) {
        audioContext = new AudioContextClass();
        clickBuffer = audioContext.createBuffer(1, Math.floor(audioContext.sampleRate * .046), audioContext.sampleRate);
        const data = clickBuffer.getChannelData(0);
        for (let n = 0; n < data.length; n++) {
          const t = n / audioContext.sampleRate;
          data[n] = ((Math.random() * 2 - 1) * Math.exp(-t * 105) +
            .19 * Math.sin(2 * Math.PI * 740 * t) * Math.exp(-t * 95));
        }
      }
      if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    } catch { /* Leave the visual animation usable if Web Audio is unavailable. */ }
  }

  // function keyClick(now) {
  //   if (!soundOn || document.hidden || !audioContext || audioContext.state !== "running" || now - lastClick < 68) return;
  //   try {
  //     lastClick = now;
  //     const source = audioContext.createBufferSource();
  //     source.buffer = clickBuffer;
  //     const filter = audioContext.createBiquadFilter();
  //     filter.type = "bandpass";
  //     filter.frequency.value = 1550 + Math.random() * 450;
  //     filter.Q.value = .65;
  //     const gain = audioContext.createGain();
  //     gain.gain.value = .16;
  //     source.connect(filter); filter.connect(gain); gain.connect(audioContext.destination);
  //     source.start();
  //     source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
  //   } catch {}
  // }

  // sound.addEventListener("click", () => {
  //   soundOn = !soundOn;
  //   sound.setAttribute("aria-pressed", String(soundOn));
  //   sound.textContent = soundOn ? "صوت المفاتيح: تشغيل" : "صوت المفاتيح: إيقاف";
  //   if (soundOn) unlockAudio();
  // });

  const segments = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("ar", { granularity: "grapheme" }) : null;
  const split = value => segments ? Array.from(segments.segment(value), x => x.segment) : Array.from(value);
  const entries = elements.map(element => ({
    element,
    html: element.innerHTML,
    characters: split(element.textContent),
    output: null,
  }));
  let state = "ready", block = 0, pos = 0, timer = null, visible = false;


  function prepare() {
    clearTimeout(timer);
    block = 0;
    pos = 0;
    for (const entry of entries) {
      const el = entry.element;
      el.innerHTML = entry.html;
      el.classList.add("tw-typing-block");
      const original = document.createElement("span");
      original.className = "tw-original";
      while (el.firstChild) original.appendChild(el.firstChild);
      const output = document.createElement("span");
      output.className = "tw-output";
      output.setAttribute("aria-hidden", "true");
      el.append(original, output);
      entry.output = output;
    }
    state = "ready";
    status.textContent = "الورقة جاهزة";
    action.textContent = "إظهار الرسالة";
  }

  function restore(entry) {
    entry.element.innerHTML = entry.html;
    entry.element.classList.remove("tw-typing-block");
    entry.output = null;
  }

  function finish() {
    clearTimeout(timer);
    for (const entry of entries) restore(entry);
    state = "done";
    status.textContent = "اكتملت الرسالة";
    action.textContent = "إعادة الكتابة";
  }

  // Keep an invisible copy of every paragraph in its original location.
  // This keeps the paper's dimensions stable and readable for screen readers.
  function step() {
    if (state !== "writing") return;
    if (document.hidden) { timer = setTimeout(step, 150); return; }
    const entry = entries[block];
    if (!entry) { finish(); return; }
    entry.output.classList.add("tw-cursor");
    const glyph = entry.characters[pos++];
    if (glyph !== undefined) {
      entry.output.textContent += glyph;
      if (glyph.trim()) keyClick(performance.now());
      let delay = 17 + Math.random() * 14;
      if (/[,،؛:]/u.test(glyph)) delay += 50;
      if (/[.!؟]/u.test(glyph)) delay += 110;
      timer = setTimeout(step, delay);
    } else {
      restore(entry);
      block++;
      pos = 0;
      timer = setTimeout(step, 140);
    }
  }

  function start() {
    if (state !== "ready") return;
    if (reducedMotion.matches) { finish(); return; }
    state = "writing";
    status.textContent = "تُكتب رسالتك الآن...";
    action.textContent = "تجاوز الكتابة";
    step();
  }

  // The existing hero button scrolls down; its gesture can also start audio.
  openButton?.addEventListener("click", () => {
    unlockAudio();
    if (soundtrack?.paused && !musicWasPlayed && !musicUserChose) {
      soundtrack.play().catch(() => {});
    }
    if (visible) start();
  });

  action.addEventListener("click", () => {
    if (state !== "done") { finish(); return; }
    unlockAudio();
    prepare();
    if (reducedMotion.matches) { finish(); return; }
    paper.scrollIntoView({ behavior: "smooth", block: "start" });
    if (visible) start();
  });

  reducedMotion.addEventListener?.("change", e => { if (e.matches) finish(); });
  if (reducedMotion.matches) { finish(); return; }
  prepare();

  // Start when the actual greeting, not just the large photograph, is visible.
  const sentinel = elements[0];
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(changes => {
      visible = changes.some(change => change.isIntersecting);
      if (visible) start();
    }, { threshold: 0.25 });
    observer.observe(sentinel);
  } else {
    openButton?.addEventListener("click", () => setTimeout(start, 650));
    const onScroll = () => {
      const rect = sentinel.getBoundingClientRect();
      visible = rect.top < window.innerHeight && rect.bottom > 0;
      if (visible) start();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
