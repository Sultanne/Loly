const openButton = document.getElementById('open-button');
const letter = document.getElementById('letter');
const paper = document.getElementById('paper');
let openTimer;
openButton.addEventListener('click', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  letter.scrollIntoView({behavior: reduce ? 'instant' : 'smooth',block:'start'});
  clearTimeout(openTimer);
  openTimer = setTimeout(() => paper.focus({preventScroll:true}), reduce ? 0 : 850);
});
const music = document.getElementById('soundtrack');
const button = document.getElementById('music-button');
const label = document.getElementById('music-label');
music.volume = .55;
function setMusic(playing) {
  button.setAttribute('aria-pressed', String(playing));
  button.setAttribute('aria-label', playing ? 'إيقاف الموسيقى الهادئة' : 'تشغيل الموسيقى الهادئة');
  label.textContent = playing ? 'إيقاف الموسيقى' : 'الموسيقى';
}
button.addEventListener('click', async () => {
  if (!music.paused) { music.pause(); return; }
  try { await music.play(); } catch (err) { label.textContent = 'تعذّر تشغيل الموسيقى'; setTimeout(() => setMusic(false),2500); }
});
music.addEventListener('play', () => setMusic(true));
music.addEventListener('pause', () => setMusic(false));
music.addEventListener('ended', () => setMusic(false));
document.addEventListener('visibilitychange', () => { if (document.hidden && !music.paused) music.pause(); });
