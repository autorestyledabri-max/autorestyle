document.addEventListener('DOMContentLoaded', () => {
  paintIcons();

  // Navbar scroll state
  const header = document.getElementById('siteHeader');
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 30);
    if (toTop) toTop.classList.toggle('show', window.scrollY > 500);
  });
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Mobile menu
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileMenuBg = document.getElementById('mobileMenuBg');
  function closeMenu() { if (mobileMenu) mobileMenu.classList.remove('open'); }
  if (hamburger) hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  if (mobileMenuBg) mobileMenuBg.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-menu a').forEach(a => a.addEventListener('click', closeMenu));

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal, .reveal-zoom');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => io.observe(el));

  // Animated counters
  const counters = document.querySelectorAll('.stat-num[data-count]');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const dur = 1400;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => counterIO.observe(el));

  // Service filter tabs (services.html)
  document.querySelectorAll('.svc-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.svc-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      document.querySelectorAll('.svc-card').forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });

  initServicesGrid();
  initServiceDetail();
  initGallery();
  initTraining();
  initSupportChat();
  initLeadForms();
  initPopup();
});

// ---------- Shared service photo-card markup ----------
// Real supplied photo when the service has one (s.image); otherwise an
// honest, non-photographic "signature pattern" card using the service's
// existing icon rendered large — never a fabricated or stock photo.
function renderServicePhotoCard(s) {
  const visual = s.image
    ? `<picture>
         <source srcset="assets/img/services/${s.image}.webp" type="image/webp">
         <img src="assets/img/services/${s.image}.jpg" alt="${s.name}" loading="lazy">
       </picture>`
    : `<div class="pattern-fallback">${resolveIcon(s.icon)}</div>`;
  return `
    <div class="photo-card">
      ${visual}
      <div class="photo-overlay"></div>
      <div class="photo-accent"></div>
      <div class="photo-text">
        <h4>${s.name}</h4>
        <p>${s.shortDesc}</p>
        <span class="photo-learn">Learn More ${ICONS.arrowRight}</span>
      </div>
    </div>
  `;
}

// ---------- Services grid (services.html) ----------
function initServicesGrid() {
  const grid = document.getElementById('svcGrid');
  if (!grid || typeof SERVICES === 'undefined') return;
  grid.innerHTML = SERVICES.map((s, i) => `
    <a class="svc-card reveal ${'d' + ((i % 4) + 1)}" data-cat="${s.category}" href="service-detail.html?slug=${s.slug}">
      ${renderServicePhotoCard(s)}
    </a>
  `).join('');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
  grid.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

// ---------- Service detail (service-detail.html) ----------
function initServiceDetail() {
  const root = document.getElementById('serviceDetail');
  if (!root || typeof SERVICES === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug') || SERVICES[0].slug;
  const s = SERVICES.find(x => x.slug === slug) || SERVICES[0];

  document.title = s.metaTitle || (s.name + ' — Auto ReStyle');
  const bc = document.getElementById('detailBreadcrumb');
  if (bc) bc.innerHTML = `<a href="index.html">Home</a> / <a href="services.html">Services</a> / ${s.name}`;
  const h1 = document.getElementById('detailTitle');
  if (h1) h1.textContent = s.name;
  const taglineEl = document.getElementById('detailTagline');
  if (taglineEl) {
    if (s.tagline) {
      taglineEl.textContent = s.tagline;
      taglineEl.style.display = '';
    } else {
      taglineEl.style.display = 'none';
    }
  }

  // Header banner: the service's real photo when available, otherwise the
  // same honest signature-pattern treatment used on the cards.
  const header = document.getElementById('detailHeader');
  const headerIcon = document.getElementById('detailHeaderIcon');
  if (s.image) {
    if (header) {
      header.classList.add('has-photo');
      header.style.backgroundImage = `url('assets/img/services/${s.image}-lg.jpg')`;
    }
    if (headerIcon) headerIcon.style.display = 'none';
  } else {
    if (headerIcon) headerIcon.innerHTML = resolveIcon(s.icon);
  }

  const desc = document.getElementById('detailDesc');
  if (desc) desc.textContent = s.description || s.shortDesc;

  const aboutWrap = document.getElementById('detailAboutWrap');
  const aboutEl = document.getElementById('detailAbout');
  if (s.about) {
    if (aboutEl) aboutEl.textContent = s.about;
  } else if (aboutWrap) {
    aboutWrap.style.display = 'none';
  }

  const whyWrap = document.getElementById('detailWhyWrap');
  const whyEl = document.getElementById('detailWhy');
  if (s.whyNeeded) {
    if (whyEl) whyEl.textContent = s.whyNeeded;
  } else if (whyWrap) {
    whyWrap.style.display = 'none';
  }

  const featuresEl = document.getElementById('detailFeatures');
  if (featuresEl) {
    featuresEl.innerHTML = (s.features || []).map(f => `<li>${ICONS.check}<span>${f}</span></li>`).join('');
  }
  const processWrap = document.getElementById('detailProcessWrap');
  const processEl = document.getElementById('detailProcess');
  if (s.process && s.process.length) {
    if (processEl) processEl.innerHTML = s.process.map(p => `<li>${p}</li>`).join('');
  } else if (processWrap) {
    processWrap.style.display = 'none';
  }
  const whyChooseWrap = document.getElementById('detailWhyChooseWrap');
  const whyChooseEl = document.getElementById('detailWhyChoose');
  if (s.whyChooseUs) {
    if (whyChooseEl) whyChooseEl.textContent = s.whyChooseUs;
  } else if (whyChooseWrap) {
    whyChooseWrap.style.display = 'none';
  }
  const suitableWrap = document.getElementById('detailSuitableWrap');
  const suitableEl = document.getElementById('detailSuitable');
  if (s.suitableFor && s.suitableFor.length) {
    if (suitableEl) suitableEl.innerHTML = s.suitableFor.map(x => `<span class="tag">${x}</span>`).join('');
  } else if (suitableWrap) {
    suitableWrap.style.display = 'none';
  }
  const careWrap = document.getElementById('detailCareWrap');
  const careEl = document.getElementById('detailCare');
  if (s.careTips && s.careTips.length) {
    if (careEl) careEl.innerHTML = s.careTips.map(t => `<li>${ICONS.check}<span>${t}</span></li>`).join('');
  } else if (careWrap) {
    careWrap.style.display = 'none';
  }
  const warrantyEl = document.getElementById('detailWarranty');
  if (warrantyEl) {
    if (s.warranty && s.warranty !== 'CLIENT INFORMATION REQUIRED') {
      warrantyEl.textContent = 'Warranty: ' + s.warranty;
    } else {
      warrantyEl.textContent = 'Warranty terms for this service: to be confirmed with our team — ask us directly when booking.';
    }
  }
  // "Other services" quick links
  const others = document.getElementById('detailOthers');
  if (others) {
    others.innerHTML = SERVICES.filter(x => x.slug !== s.slug).slice(0, 5).map(x =>
      `<a href="service-detail.html?slug=${x.slug}">${x.name}</a>`
    ).join('');
  }

  // Service-specific CTA override (e.g. PPF's "Book Your PPF Service")
  const ctaBtn = document.getElementById('detailCtaBookBtn');
  if (ctaBtn && s.ctaLabel) ctaBtn.textContent = s.ctaLabel;

  paintIcons(root);
}

// ---------- Gallery (gallery.html) ----------
// All 11 real Auto ReStyle photos supplied by the client, in spec order.
// Two (gallery-06, gallery-11) have no confirmed service caption yet — per
// instructions we never invent one, so they render with no title overlay.
const GALLERY_ITEMS = [
  { slug: 'gallery-01', width: 720,  height: 714,  caption: 'Maintenance Wash' },
  { slug: 'gallery-02', width: 408,  height: 612,  caption: 'Standard Wash' },
  { slug: 'gallery-03', width: 1080, height: 1920, caption: 'Bike Detailing' },
  { slug: 'gallery-04', width: 1290, height: 719,  caption: 'Auto ReStyle Detailing' },
  { slug: 'gallery-05', width: 1290, height: 2168, caption: 'Interior Cleaning & Coating' },
  { slug: 'gallery-06', width: 1199, height: 1799 },
  { slug: 'gallery-07', width: 900,  height: 900,  caption: 'Wash & Dry Cleaning' },
  { slug: 'gallery-08', width: 1290, height: 1417, caption: 'Ceramic Coating Maintenance' },
  { slug: 'gallery-09', width: 640,  height: 480,  caption: 'Window Films' },
  { slug: 'gallery-10', width: 600,  height: 600,  caption: 'Car Denting & Painting' },
  { slug: 'gallery-11', width: 1200, height: 1492 },
];

function initGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;

  grid.innerHTML = GALLERY_ITEMS.map((item, i) => `
    <button type="button" class="gallery-item reveal-zoom ${'d' + ((i % 4) + 1)}" data-index="${i}"
      aria-label="${item.caption ? 'View ' + item.caption + ' photo' : 'View photo'}">
      <picture>
        <source srcset="assets/img/gallery/${item.slug}.webp" type="image/webp">
        <img src="assets/img/gallery/${item.slug}.jpg" alt="${item.caption || 'Auto ReStyle work'}" loading="lazy" style="aspect-ratio:${item.width}/${item.height};">
      </picture>
      <div class="gi-overlay"></div>
      <div class="gi-zoom">${ICONS.zoomIn}</div>
      ${item.caption ? `<p class="gi-caption">${item.caption}</p>` : ''}
      <img class="gi-watermark" src="images/logo.png" alt="" aria-hidden="true">
    </button>
  `).join('');
  paintIcons(grid);

  // Dynamically-injected content is built after the page's global scroll-reveal
  // observer already ran — give this grid its own, same pattern as
  // initServicesGrid().
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });
  grid.querySelectorAll('.reveal-zoom').forEach(el => io.observe(el));

  // ---- Lightbox ----
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbCaption = document.getElementById('lightboxCaption');
  if (!lightbox || !lbImg) return;
  let current = null;

  function show(index) {
    current = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    const item = GALLERY_ITEMS[current];
    lbImg.src = `assets/img/gallery/${item.slug}.jpg`;
    lbImg.alt = item.caption || 'Auto ReStyle work';
    lbCaption.textContent = item.caption || '';
    lbCaption.style.display = item.caption ? '' : 'none';
  }
  function open(index) {
    show(index);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    current = null;
  }
  function prev() { if (current !== null) show(current - 1); }
  function next() { if (current !== null) show(current + 1); }

  grid.querySelectorAll('.gallery-item').forEach(btn => {
    btn.addEventListener('click', () => open(parseInt(btn.dataset.index, 10)));
  });
  document.getElementById('lightboxClose').addEventListener('click', close);
  document.getElementById('lightboxPrev').addEventListener('click', (e) => { e.stopPropagation(); prev(); });
  document.getElementById('lightboxNext').addEventListener('click', (e) => { e.stopPropagation(); next(); });
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });
}

// ---------- Training program (packages.html) ----------
// Reads TRAINING_CONFIG (assets/data.js) so the batch date and the
// training-only phone number are edited from one place. Safely no-ops on
// any page that doesn't have these elements.
function initTraining() {
  if (typeof TRAINING_CONFIG === 'undefined') return;
  const cfg = TRAINING_CONFIG;

  const note = document.getElementById('trainingBatchNote');
  if (note) {
    note.innerHTML = `<strong>${cfg.batchLabel} ${cfg.batchDate}.</strong> ${cfg.availability}` +
      (cfg.certification ? ' Certification provided' : '') +
      (cfg.jobAssistance ? ', with job assistance after successful completion' : '') +
      ' — book your seat now.';
  }

  const waBtn = document.getElementById('trainingWhatsAppBtn');
  if (waBtn) {
    const waNumber = cfg.phone.replace('+', '');
    const waText = encodeURIComponent("Hi Auto ReStyle, I'm interested in the Professional Detailing Training Program. Please share registration and batch details.");
    waBtn.href = `https://wa.me/${waNumber}?text=${waText}`;
    waBtn.target = '_blank';
    waBtn.rel = 'noopener';
  }

  const callBtn = document.getElementById('trainingCallBtn');
  if (callBtn) {
    callBtn.href = `tel:${cfg.phone}`;
  }
}

// ---------- Support chat widget (all pages) ----------
function initSupportChat() {
  const toggle = document.getElementById('chatToggle');
  const panel = document.getElementById('chatPanel');
  const closeBtn = document.getElementById('chatClose');
  const body = document.getElementById('chatBody');
  if (!toggle || !panel) return;

  function openPanel() {
    panel.classList.add('open');
    if (!body.dataset.rendered) renderFaqs();
  }
  toggle.addEventListener('click', () => {
    const willOpen = !panel.classList.contains('open');
    panel.classList.toggle('open');
    if (willOpen) openPanel();
  });
  if (closeBtn) closeBtn.addEventListener('click', () => panel.classList.remove('open'));

  function renderFaqs() {
    body.dataset.rendered = '1';
    const picks = (typeof FAQS !== 'undefined' ? FAQS : []).slice(0, 5);
    body.innerHTML = `
      <div class="chat-bubble">Hi! I'm the Auto ReStyle assistant. Ask a quick question below, or leave your details and our team will reach out.</div>
      <div id="chatFaqList">${picks.map((f, i) => `<button class="chat-faq-btn" data-i="${i}">${f.question}</button>`).join('')}</div>
      <div id="chatAnswers"></div>
      <div class="chat-form-note">Didn't find your answer? Leave your details:</div>
      <form class="chat-form" id="chatForm">
        <input type="text" placeholder="Your Name" required>
        <input type="tel" placeholder="Phone Number" required>
        <textarea placeholder="Your question"></textarea>
        <button type="submit" class="btn btn-primary btn-block btn-sm">Send</button>
      </form>
    `;
    body.querySelectorAll('.chat-faq-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = picks[parseInt(btn.dataset.i, 10)];
        const ans = document.getElementById('chatAnswers');
        ans.innerHTML = `<div class="chat-answer">${f.answer}</div>`;
        body.scrollTop = body.scrollHeight;
      });
    });
    const form = document.getElementById('chatForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputs = form.querySelectorAll('input, textarea');
      const name = inputs[0]?.value;
      const phone = inputs[1]?.value;
      const question = inputs[2]?.value;
      const lines = [
        'Hi Auto ReStyle, I have a question:',
        name && `Name: ${name}`,
        phone && `Phone: ${phone}`,
        question && `Question: ${question}`,
      ].filter(Boolean);
      const waUrl = `https://wa.me/919811667475?text=${encodeURIComponent(lines.join('\n'))}`;
      const waWindow = window.open(waUrl, '_blank', 'noopener');
      if (waWindow) {
        body.innerHTML = `<div class="chat-success">${ICONS.check}Opening WhatsApp with your question — send it there and our team will reply shortly!</div>`;
      } else {
        body.innerHTML = `<div class="chat-success">${ICONS.x}We couldn't open WhatsApp automatically. <a href="${waUrl}" target="_blank" rel="noopener">Tap here to continue on WhatsApp</a>.</div>`;
      }
      paintIcons(body);
    });
    paintIcons(body);
  }
}

// ---------- Contact / Franchise forms ----------
// This is a static site with no backend, so submissions deep-link to
// WhatsApp — the business's real, already-published contact number used
// throughout the site — pre-filled with what the visitor entered, rather
// than silently doing nothing or inventing a fake "message sent" state.
function initLeadForms() {
  function wireForm(formId, buildLines, successId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Basic required-field check so we don't open WhatsApp with an empty message.
      const requiredFields = Array.from(form.querySelectorAll('[required]'));
      const firstInvalid = requiredFields.find((el) => !el.value || !el.value.trim());
      const success = document.getElementById(successId);
      if (firstInvalid) {
        if (success) {
          success.style.display = 'flex';
          success.className = 'form-success form-error';
          success.innerHTML = `${ICONS.x}<span>Please fill in all required fields before sending.</span>`;
        }
        firstInvalid.focus();
        return;
      }

      const text = buildLines().filter(Boolean).join('\n');
      const waWindow = window.open(`https://wa.me/919811667475?text=${encodeURIComponent(text)}`, '_blank', 'noopener');

      if (!success) return;

      if (waWindow) {
        // WhatsApp actually opened — this is a genuine success state, not an assumed one.
        success.style.display = 'flex';
        success.className = 'form-success';
        success.innerHTML = `${ICONS.check}<span>Opening WhatsApp with your details — just hit send there and our team will reply shortly.</span>`;
        form.reset();
      } else {
        // Popup was blocked (or WhatsApp couldn't be opened) — say so plainly and
        // give a manual link instead of claiming a success that didn't happen.
        const waUrl = `https://wa.me/919811667475?text=${encodeURIComponent(text)}`;
        success.style.display = 'flex';
        success.className = 'form-success form-error';
        success.innerHTML = `${ICONS.x}<span>We couldn't open WhatsApp automatically (your browser may have blocked the pop-up). <a href="${waUrl}" target="_blank" rel="noopener">Tap here to send your enquiry on WhatsApp</a>, or call us directly at <a href="tel:+919811667475">+91 98116 67475</a>.</span>`;
      }
    });
  }

  wireForm('contactForm', () => [
    'Hi Auto ReStyle, I would like to enquire:',
    document.getElementById('cfName')?.value && `Name: ${document.getElementById('cfName').value}`,
    document.getElementById('cfPhone')?.value && `Phone: ${document.getElementById('cfPhone').value}`,
    document.getElementById('cfEmail')?.value && `Email: ${document.getElementById('cfEmail').value}`,
    document.getElementById('cfService')?.value && `Service: ${document.getElementById('cfService').value}`,
    document.getElementById('cfMessage')?.value && `Message: ${document.getElementById('cfMessage').value}`,
  ], 'cfSuccess');

  wireForm('franchiseForm', () => [
    'Hi Auto ReStyle, I would like to enquire about a franchise:',
    document.getElementById('ffName')?.value && `Name: ${document.getElementById('ffName').value}`,
    document.getElementById('ffPhone')?.value && `Phone: ${document.getElementById('ffPhone').value}`,
    document.getElementById('ffEmail')?.value && `Email: ${document.getElementById('ffEmail').value}`,
    document.getElementById('ffCity')?.value && `City / Location: ${document.getElementById('ffCity').value}`,
    document.getElementById('ffMessage')?.value && `Details: ${document.getElementById('ffMessage').value}`,
  ], 'ffSuccess');
}

// ---------- Lead popup (all pages) ----------
// Opens 20 seconds after every page load or refresh. Closing it does not
// remember anything, so it shows again on the next load.
const POPUP_DELAY = 20000;                          // 20 seconds, in milliseconds
const POPUP_EMAIL = 'autorestyle.dabri@gmail.com';  // where popup enquiries go
const POPUP_WEB3_KEY = '3f456783-5400-490b-be94-4db59551020f';  // public key from web3forms.com
const POPUP_WEB3_URL = 'https://api.web3forms.com/submit';

function initPopup() {
  setTimeout(openPopup, POPUP_DELAY);
}

function openPopup() {
  if (document.getElementById('leadPopup')) return;

  const el = document.createElement('div');
  el.className = 'popup';
  el.id = 'leadPopup';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'popupTitle');
  el.innerHTML = `
    <div class="form-card">
      <button class="popup-close" type="button" aria-label="Close">&times;</button>
      <div id="popupBody">
        <h3 id="popupTitle" style="font-size:19px;margin-bottom:6px;">Send Us A Message</h3>
        <p class="muted" style="font-size:13px;margin-bottom:20px;">Fill in your details and we&rsquo;ll get back to you shortly.</p>
        <form id="popupForm" novalidate>
          <div class="form-row">
            <input class="form-field" type="text" name="name" placeholder="Full Name" autocomplete="name">
            <input class="form-field" type="tel" name="phone" placeholder="Phone Number" autocomplete="tel">
          </div>
          <div class="form-row">
            <input class="form-field" type="email" name="email" placeholder="Email Address" autocomplete="email">
            <select class="form-field" name="profile">
              <option value="" selected disabled>Select Profile</option>
              <option>Dealer</option>
              <option>Distributor</option>
              <option>Wholesaler</option>
            </select>
          </div>
          <textarea class="form-field" name="message" placeholder="Your Message (optional)"></textarea>
          <button type="submit" class="btn btn-primary btn-block" id="popupSubmit" style="margin-top:14px;">Send Message ${ICONS.arrowRight}</button>
          <p class="form-success form-error" id="popupErr" style="display:none;"></p>
        </form>
      </div>
    </div>`;
  document.body.appendChild(el);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => el.classList.add('open'));

  function onKey(e) { if (e.key === 'Escape') close(); }
  function close() {
    el.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(() => el.remove(), 300);
  }
  document.addEventListener('keydown', onKey);
  el.querySelector('.popup-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el) close(); });   // click outside the card

  const form = el.querySelector('#popupForm');
  const err = el.querySelector('#popupErr');
  function showErr(msg, field) {
    err.style.display = 'flex';
    err.innerHTML = `${ICONS.x}<span>${msg}</span>`;
    if (field) form.elements[field].focus();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (k) => form.elements[k].value.trim();

    if (v('name').length < 2) return showErr('Please enter your name.', 'name');
    if (v('phone').replace(/\D/g, '').length < 7) return showErr('Please enter a phone number we can reach you on.', 'phone');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v('email'))) return showErr('Please enter a valid email address.', 'email');
    if (!v('profile')) return showErr('Please select your profile.', 'profile');
    err.style.display = 'none';

    const btn = document.getElementById('popupSubmit');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    const note = v('message');
    const payload = {
      name: v('name'),
      phone: v('phone'),
      email: v('email'),
      profile: v('profile'),
      message: 'Profile: ' + v('profile') + (note ? '\n' + note : ''),
      page: location.pathname
    };
    const subject = 'Popup lead \u2014 ' + payload.profile + ' \u2014 ' + payload.name;

    let sent = false, viaMail = false;
    try {
      const r = await fetch(POPUP_WEB3_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: POPUP_WEB3_KEY, from_name: 'Auto ReStyle website popup', subject, ...payload })
      });
      sent = r.ok;
    } catch (ex) { /* fall back below */ }

    if (!sent) {
      // Last resort: open the visitor's mail app, addressed to the same inbox
      window.location.href = 'mailto:' + POPUP_EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent('Name: ' + payload.name + '\nPhone: ' + payload.phone + '\nEmail: ' + payload.email + '\n' + payload.message);
      viaMail = true;
    }

    document.getElementById('popupBody').innerHTML = `
      <h3 style="font-size:19px;margin-bottom:10px;">Thank you!</h3>
      <p class="muted" style="font-size:14px;">${viaMail
        ? 'Your email app has opened with your details filled in &mdash; just press send and it reaches us.'
        : 'We have your details and will get back to you during working hours.'}</p>
      <p class="muted" style="font-size:14px;margin-top:10px;">Need it sooner? <a href="https://wa.me/919811667475" target="_blank" rel="noopener" style="color:var(--red);font-weight:600;">WhatsApp us</a> or call <a href="tel:+919811667475" style="color:var(--red);font-weight:600;">+91 98116 67475</a>.</p>
      <button type="button" class="btn btn-primary" id="popupDone" style="margin-top:22px;">Close</button>`;
    document.getElementById('popupDone').addEventListener('click', close);
  });
}