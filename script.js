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

// Booking request: nothing is saved; the details only go into the WhatsApp message
const booking = $('#booking'), form = booking.querySelector('form'), fallback = $('#fallback');
$$('.book').forEach(btn => btn.onclick = () => {
  form.elements.product.value = btn.dataset.product;
  $('#variety').hidden = btn.dataset.product !== 'Others';
  booking.showModal();
});
booking.querySelector('.x').onclick = () => booking.close();
booking.addEventListener('close', () => { form.reset(); fallback.hidden = true; fallback.removeAttribute('href'); });
form.addEventListener('input', e => e.target.setCustomValidity(''));
const cleanMobile = v => v.replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');
form.onsubmit = e => {
  e.preventDefault();
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()]));
  v.mobile = cleanMobile(v.mobile);
  const rules = {
    mobile: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number', '10 अंकों का सही मोबाइल नंबर लिखें'],
    quantity: [/^[1-9]\d*$/, 'Enter a whole number, 1 or more', 'मात्रा 1 या उससे अधिक पूरी संख्या में लिखें'],
    pin: [/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code', '6 अंकों का सही पिन कोड लिखें']
  };
  for (const el of form.querySelectorAll('input[required]:not([readonly])')) {
    const value = v[el.name], rule = rules[el.name];
    let error = '';
    if (rule && !rule[0].test(value)) error = rule[hindi ? 2 : 1];
    else if (!value) error = hindi ? 'यह जानकारी भरें' : 'Please fill in this field';
    el.setCustomValidity(error);
  }
  if (!form.reportValidity()) return;
  const product = v.product !== 'Others' ? v.product : 'अन्य किस्म' + (v.variety ? ` (${v.variety})` : '');
  const message = `नमस्ते श्री राम एग्री बायोटेक,

मुझे आपके उत्पाद की बुकिंग करनी है।

नाम: ${v.name}
मोबाइल नंबर: ${v.mobile}
उत्पाद: ${product}
मात्रा: ${v.quantity} पौधे
डिलीवरी का पता: ${v.village}, जिला ${v.district}, ${v.state} - ${v.pin}

कृपया उपलब्धता और कीमत की जानकारी दें।

धन्यवाद।`;
  fallback.href = 'https://wa.me/917905814984?text=' + encodeURIComponent(message);
  fallback.hidden = false;
  window.open(fallback.href, '_blank', 'noopener');
};

$('#viewer').addEventListener('click', e => { if (e.target.id === 'viewer') e.target.close(); });
