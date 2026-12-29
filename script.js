// 1. The Menu button on phones. 2. Escape closes the drop-down. 3. Motion. 4. The split on the Hati Tayo page.
const button = document.querySelector('.menu-button'), menu = document.getElementById('menu'), sub = document.querySelector('.has-sub');
const toggle = (on) => { menu.classList.toggle('on', on); button.setAttribute('aria-expanded', on); };
button.addEventListener('click', () => toggle(!menu.classList.contains('on')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (sub.matches(':hover, :focus-within')) sub.classList.add('shut');
  if (menu.classList.contains('on')) { toggle(false); button.focus(); }
});
['mouseleave', 'focusout'].forEach((type) => sub.addEventListener(type, () => sub.classList.remove('shut')));

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Numbers such as 7,656 or 27 courses count up. Text with two numbers, or one below 10, stays as it is.
  const count = (el) => {
    const text = el.textContent, found = text.match(/\d[\d,.]*/g) || [], end = Number(String(found[0]).replace(/,/g, ''));
    if (found.length !== 1 || !(end >= 10)) return;
    const start = performance.now();
    requestAnimationFrame(function step(now) {
      const t = Math.min(Math.max(now - start, 0) / 1000, 1);
      el.textContent = t < 1 ? text.replace(found[0], Math.round(end * (1 - (1 - t) ** 4)).toLocaleString('en-US')) : text;
      if (t < 1) requestAnimationFrame(step);
    });
  };

  // Parts below the first screen wait, then rise in one after another as you reach them.
  const parts = 'section > .wrap > h2, section:not(.hero) .split > *, .cards > li, .products > li, .numbers > div, .pair > figure, .versus tr, .feature > *, .steps > li, .wide, .extras > li, .facts > div, .results > li, .closing .wrap > *';
  const watch = new IntersectionObserver((entries) => entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
    watch.unobserve(target);
    target.classList.remove('wait');
    target.animate([{ opacity: 0, transform: 'translateY(1.75rem)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: Math.min(i, 5) * 70, easing: 'cubic-bezier(.23, 1, .32, 1)', fill: 'backwards' });
    target.querySelectorAll('.numbers dd, .big').forEach(count);
  }), { rootMargin: '0px 0px -60px 0px' });
  [...document.querySelectorAll(parts)].filter((el) => el.getBoundingClientRect().top > innerHeight).forEach((el) => { el.classList.add('wait'); watch.observe(el); });

  // A soft light in the top banner follows the mouse.
  const banner = document.querySelector('.hero, .product-hero');
  if (banner) {
    banner.insertAdjacentHTML('afterbegin', '<div class="glow"><i></i></div>');
    banner.addEventListener('pointermove', (e) => {
      const box = banner.getBoundingClientRect();
      if (e.pointerType === 'mouse') banner.querySelector('.glow i').style.transform = `translate(${e.clientX - box.left}px, ${e.clientY - box.top}px)`;
    });
  }
}

// Same rule as the app: count in whole centavos, and leftover centavos go to the payer first.
function split(cents, people) {
  const base = Math.floor(cents / people), rest = cents - base * people;
  return Array.from({ length: people }, (_, i) => base + (i < rest ? 1 : 0));
}
const peso = (cents) => (cents / 100).toLocaleString('en-PH', { minimumFractionDigits: 2 });

const form = document.getElementById('split'), out = document.getElementById('shares');
function show() {
  const amount = form.amount.value.replace(/[₱,\s]/g, ''), cents = Math.round(Number(amount) * 100);
  const shares = document.createElement('span'), sum = document.createElement('span');
  shares.className = 'shares'; sum.className = 'sum';
  if (!/^\d*\.?\d{0,2}$/.test(amount) || !(cents > 0) || cents > 99999999) {
    sum.textContent = 'Type an amount from 0.01 to 999,999.99.';
  } else {
    const list = split(cents, Number(form.people.value)), extra = cents % list.length;
    list.forEach((c) => { const b = document.createElement('b'); b.textContent = peso(c); shares.append(b, ' '); });
    sum.textContent = `Adds up to ${peso(list.reduce((a, c) => a + c, 0))}. ` + (
      !extra ? 'Everyone pays the same.' :
      extra === 1 ? "The payer’s share takes the extra centavo." :
      `The ${extra} extra centavos go to ${extra} people, starting with the payer.`);
  }
  out.replaceChildren(shares, sum);
}
if (form) {
  form.addEventListener('input', show);
  form.addEventListener('submit', (e) => e.preventDefault());
}
