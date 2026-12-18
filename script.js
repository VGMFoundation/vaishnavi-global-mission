const toggle = document.getElementById('language-toggle');
let language = 'en';
function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.body.classList.toggle('hindi', next === 'hi');
  document.querySelectorAll('[data-en][data-hi]').forEach(el => {
    el.textContent = el.dataset[next];
  });
  toggle.textContent = next === 'en' ? 'हिन्दी' : 'English';
}
toggle.addEventListener('click', () => setLanguage(language === 'en' ? 'hi' : 'en'));
document.querySelector('.menu-toggle').addEventListener('click', e => {
  const nav = document.querySelector('.nav');
  const open = nav.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => {
  document.querySelector('.nav').classList.remove('open');
  document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();
