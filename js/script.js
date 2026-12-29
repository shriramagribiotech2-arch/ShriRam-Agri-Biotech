const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const menu = $('#menu'), burger = $('#burger');
function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// English / Hindi switch
let hindi = false;
$('#lang').onclick = e => {
  hindi = !hindi;
  $$('[data-hi]').forEach(el => {
    el.dataset.en ??= el.textContent;
    el.textContent = hindi ? el.dataset.hi : el.dataset.en;
  });
  document.documentElement.lang = hindi ? 'hi' : 'en';
  e.target.textContent = hindi ? 'English' : 'हिन्दी';
};

// Handle images that are not in the assets folder yet
$$('img').forEach(img => {
  const fail = () => {
    const box = img.closest('.catalog');
    if (box) { box.classList.add('no-img'); box.disabled = true; }
    else img.hidden = true;
  };
  img.addEventListener('error', fail);
  if (img.complete && !img.naturalWidth && img.loading !== 'lazy') fail();
});

$$('.catalog, .tile').forEach(b => b.onclick = () => {
  const view = $('#viewer img');
  view.src = b.dataset.full || 'assets/banana-plant-varieties.webp';
  view.alt = b.querySelector('img').alt;
  $('#viewer').showModal();
});

if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('show'); io.unobserve(x.target); }
  }), { threshold: 0.1 });
  $$('.reveal').forEach(el => io.observe(el));
}
$('#year').textContent = new Date().getFullYear();

// Product details popup (Escape closes it natively)
const product = $('#product');
$$('.details').forEach(btn => btn.onclick = () => {
  const card = btn.closest('.card'), img = card.querySelector('img'), wa = card.querySelector('a');
  $('#p-img').src = img.src;
  $('#p-img').alt = img.alt;
  $('#p-name').textContent = card.querySelector('h3').textContent;
  $('#p-desc').textContent = card.querySelector('p').textContent;
  $('#p-wa').href = wa.href;
  $('#p-wa').textContent = wa.textContent;
  product.showModal();
});
product.querySelector('.x').onclick = () => product.close();
// A click on the dimmed backdrop targets the dialog itself
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
