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
  button.setAttribute('aria-label', playing ? 'إيقاف الساوندتراك' : 'تشغيل الساوندتراك ');
  label.textContent = playing ? 'إيقاف الساوندتراك' : 'الساوندتراك';
}
button.addEventListener('click', async () => {
  if (!music.paused) { music.pause(); return; }
  try { await music.play(); } catch (err) { label.textContent = 'كلمي الحمار سلطان يشوف حل ما تشتغل الاغنية'; setTimeout(() => setMusic(false),2500); }
});
music.addEventListener('play', () => setMusic(true));
music.addEventListener('pause', () => setMusic(false));
music.addEventListener('ended', () => setMusic(false));
document.addEventListener('visibilitychange', () => { if (document.hidden && !music.paused) music.pause(); });

window.addEventListener('load', async () => {
  try {
    await music.play();
  } catch {
    document.addEventListener('click', () => {
      music.play().catch(() => {});
    }, { once: true });
  }
});