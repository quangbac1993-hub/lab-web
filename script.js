const header = document.querySelector('[data-header]');
const nav = document.querySelector('[data-nav]');
const navToggle = document.querySelector('[data-nav-toggle]');
const langToggle = document.querySelector('[data-lang-toggle]');
const pageName = document.body.dataset.page || 'home';

const getSavedLang = () => localStorage.getItem('iml-language') || 'vi';

const readPath = (obj, path) => path.split('.').reduce((value, key) => value?.[key], obj);

const CHEMICAL_FORMULAS = /\b(?:MnFe2O4|Fe3O4|Fe2O3|La2O3|CeO2|BiVO4|BiTaO4|BiFeO3|Ag3VO4|TiO2|SiO2|Al2O3|C3N4|CO2|H2O)\b/g;
const CHEMICAL_IONS = /\b(Fe|Ce|La|Mn|Cu|Zn|Pb|Cd|As)(\d+)([+-])(?!\w)/g;
const formatScientificText = (text = '') => String(text)
  .replace(CHEMICAL_FORMULAS, (formula) => formula.replace(/(\d+)/g, '<sub>$1</sub>'))
  .replace(CHEMICAL_IONS, '$1<sup>$2$3</sup>');

const rotator = document.querySelector('[data-rotator]');
let slideIndex = 0, slideTimer, paused = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function renderActivitiesPreview(items, lang) {
  clearInterval(slideTimer);
  const vi = lang === 'vi';
  const slides = rotator.querySelector('.activity-slides');
  const pause = rotator.querySelector('[data-pause]');
  const previous = rotator.querySelector('[data-prev]');
  const next = rotator.querySelector('[data-next]');
  rotator.hidden = !items.length;
  rotator.setAttribute('aria-label', vi ? 'Hoạt động nổi bật' : 'Featured activities');
  rotator.querySelector('.activity-controls').hidden = items.length < 2;
  if (!items.length) return;
  previous.setAttribute('aria-label', vi ? 'Hoạt động trước' : 'Previous activity');
  next.setAttribute('aria-label', vi ? 'Hoạt động tiếp theo' : 'Next activity');
  slides.innerHTML = items.map(item => `<a href="#${item.slug}">
    ${item.images?.length ? `<img src="${item.images[0]}" alt="">` : ''}
    <time datetime="${item.date}">${item.date.slice(0, 4)}</time>
    <strong>${item.title}</strong></a>`).join('');
  function show(step) {
    slideIndex = (slideIndex + step + items.length) % items.length;
    Array.from(slides.children).forEach((link, i) => link.classList.toggle('current', i === slideIndex));
    rotator.querySelector('[data-position]').textContent = `${slideIndex + 1} / ${items.length}`;
  }
  function playback() {
    clearInterval(slideTimer);
    pause.textContent = paused ? (vi ? 'Phát tiếp' : 'Play') : (vi ? 'Tạm dừng' : 'Pause');
    slides.setAttribute('aria-live', paused ? 'polite' : 'off');
    if (!paused && items.length > 1) slideTimer = setInterval(() => {
      if (!document.hidden && !slides.matches(':hover, :focus-within')) show(1);
    }, 6000);
  }
  previous.onclick = () => { show(-1); playback(); };
  next.onclick = () => { show(1); playback(); };
  pause.onclick = () => { paused = !paused; playback(); };
  slides.onclick = () => document.getElementById(items[slideIndex].slug).querySelector('details').open = true;
  show(0);
  playback();
}

function renderList(container, key, lang) {
  const data = siteContent[lang];
  const items = data[key];
  if (key === 'researchItems') {
    container.className = 'card-grid';
    container.innerHTML = items.map((item, index) => {
      const card = Array.isArray(item) ? { title: item[0], text: item[1] } : item;
      const url = card.url && !window.location.pathname.includes('/pages/') ? `pages/${card.url}` : card.url;
      const label = lang === 'vi' ? 'Xem chi tiết' : 'View details';
      const link = url ? `<a class="card-link" href="${url}">${label}</a>` : '';
      return `
      <article class="research-card reveal delay-${index % 4}">
        <span class="card-index">${String(index + 1).padStart(2, '0')}</span>
        <h3>${formatScientificText(card.title)}</h3><p>${formatScientificText(card.text)}</p>${link}
      </article>`;
    }).join('');
  }
  if (key === 'capabilities') {
    container.className = 'capability-list reveal delay-1';
    container.innerHTML = items.map(([title, text]) => `<div class="capability-item"><strong>${formatScientificText(title)}</strong><span>${formatScientificText(text)}</span></div>`).join('');
  }
  if (key === 'researchDetail') {
    const topic = new URLSearchParams(window.location.search).get('topic') || 'rare-earths';
    const detail = data.researchDetails?.[topic] || data.researchDetails?.['rare-earths'];
    container.className = 'research-detail';
    const labels = lang === 'vi'
      ? { back: '← Hướng nghiên cứu', studies: 'Nội dung nghiên cứu', outputs: 'Công bố và kết quả tiêu biểu' }
      : { back: '← Research', studies: 'Specific studies', outputs: 'Selected outputs' };
    container.innerHTML = `<a class="back-link" href="research.html">${labels.back}</a><h2>${formatScientificText(detail.title)}</h2><p class="lead">${formatScientificText(detail.lead)}</p><div class="detail-columns"><section><h3>${labels.studies}</h3><ul>${detail.studies.map((item) => `<li>${formatScientificText(item)}</li>`).join('')}</ul></section><section><h3>${labels.outputs}</h3><ul>${detail.outputs.map((item) => `<li>${formatScientificText(item)}</li>`).join('')}</ul></section></div>`;
  }
  if (key === 'peopleList') {
    container.className = 'people-sections';
    const renderPerson = (item) => {
      const person = Array.isArray(item) ? { name: item[0], role: item[1], focus: item[2] } : item;
      if (person.defense || person.thesisTitle) {
        const d = person.defense, vi = lang === 'vi';
        let caption = '', details = '';
        if (d) {
          const date = new Intl.DateTimeFormat(vi ? 'vi-VN' : 'en-GB', {day:'2-digit', month:vi ? '2-digit' : 'long', year:'numeric', timeZone:'UTC'}).format(new Date(d.date + 'T00:00:00Z'));
          caption = `<figcaption>${vi ? 'Lễ bảo vệ luận án tiến sĩ' : 'Doctoral defense'} · <time datetime="${d.date}">${date}</time></figcaption>`;
          details = `<dt>${vi ? 'Chuyên ngành' : 'Field'}</dt><dd>${person.role} (${d.code})</dd><dt>${vi ? 'Cơ sở đào tạo' : 'Institution'}</dt><dd>${d.school}</dd><dt>${vi ? 'Người hướng dẫn' : 'Supervisors'}</dt><dd>${d.supervisors}</dd>`;
        }
        const label = person.thesisTitle ? (vi ? 'Tên đề tài luận án' : 'Dissertation title') : (vi ? 'Nội dung nghiên cứu' : 'Research topic');
        return `<article class="graduate-card"><figure class="archive-photo"><a href="${person.photo}" target="_blank" rel="noopener noreferrer"><img src="${person.photo}" width="1280" height="960" alt="${person.alt || d?.alt || person.name}"></a>${caption}</figure><div class="graduate-text"><p class="eyebrow">${vi ? 'Hồ sơ đào tạo tiến sĩ' : 'Doctoral research'}</p><h4>${person.name}</h4><dl>${details}<dt>${label}</dt><dd>${formatScientificText(person.thesisTitle || person.focus)}</dd></dl></div></article>`;
      }
      const initials = person.name.trim().split(/\s+/).slice(-2).map((part) => part[0]).join('');
      const links = (person.links || []).map((link) => `<a href="${link.url}" target="_blank" rel="noreferrer">${link.label}</a>`).join('');
      const avatar = person.photo ? `<img class="avatar-photo" src="${person.photo}" alt="${person.name}" />` : `<div class="avatar">${initials}</div>`;
      return `<article class="person reveal">${avatar}<h3>${person.name}</h3><p class="person-role">${person.role}</p>${person.employment ? `<span class="employment-badge">${person.employment}</span>` : ''}${person.affiliation ? `<p class="person-affiliation">${person.affiliation}</p>` : ''}${person.focus ? `<p class="person-focus">${formatScientificText(person.focus)}</p>` : ''}${person.email ? `<a class="person-email" href="mailto:${person.email}">${person.email}</a>` : ''}<div class="profile-links">${links}</div></article>`;
    };
    container.innerHTML = items.map((group) => {
      if (!group.members) return renderPerson(group);
      let cards;
      if (group.id === 'alumni') {
        const byYear = new Map();
        for (const member of group.members) {
          const year = String(member.graduationYear || member.defense.date.slice(0, 4));
          if (!byYear.has(year)) byYear.set(year, []);
          byYear.get(year).push(renderPerson(member));
        }
        cards = [...byYear.keys()].sort().reverse().map(year =>
          `<h3 class="alumni-year">${year}</h3>${byYear.get(year).join('')}`
        ).join('');
      } else {
        cards = group.members.map(renderPerson).join('');
      }
      return `<section class="people-section${group.id === 'alumni' ? '' : ' reveal'}"${group.id ? ` id="${group.id}"` : ''}><h2 class="people-section-heading"><span>${group.section}</span></h2><div class="people-grid page-grid">${cards}</div></section>`;
    }).join('');
  }

  if (key === 'publicationList') {
    container.className = 'publication-list';
    const sortedItems = [];
    let group = [];
    const flushGroup = () => {
      sortedItems.push(...group.sort((a, b) => Number(b.year || 0) - Number(a.year || 0)));
      group = [];
    };
    items.forEach((item) => {
      if (item.type === 'section') {
        flushGroup();
        sortedItems.push(item);
      } else {
        group.push(item);
      }
    });
    flushGroup();
    container.innerHTML = sortedItems.map((item) => {
      if (item.type === 'section') return `<h2 id="${item.id}" class="publication-section-title reveal">${item.title}</h2>`;
      const formattedTitle = formatScientificText(item.title);
      const title = item.url ? `<a href="${item.url}" target="_blank" rel="noreferrer">${formattedTitle}</a>` : formattedTitle;
      return `<article class="reveal ${item.type === 'patent' ? 'patent-item' : ''}"><span>${item.year}</span><h3>${title}</h3><p>${formatScientificText(item.meta)}</p></article>`;
    }).join('');
  }
  if (key === 'activitiesList') {
    container.className = 'activity-years';
    const dated = items.filter(item => /^\d{4}-\d{2}-\d{2}$/.test(item.date)).slice().sort((a, b) => b.date.localeCompare(a.date));
    const years = [...new Set(dated.map(item => item.date.slice(0, 4)))];
    if (rotator) renderActivitiesPreview(dated, lang);
    container.innerHTML = years.map(year => `<section class="activity-year" aria-labelledby="year-${year}"><h2 id="year-${year}">${year}</h2>${dated.filter(item => item.date.startsWith(year)).map(item => `<article class="activity-story" id="${item.slug}"><div class="activity-meta"><span>${item.tag}</span><time datetime="${item.date}">${new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(item.date + 'T00:00:00Z'))}</time></div><h3>${item.title}</h3><p class="activity-summary">${item.summary}</p><details><summary>${lang === 'vi' ? 'Đọc toàn bài' : 'Read full article'}</summary><div class="activity-body">${item.images && item.images.length ? `<div class="activity-gallery">${item.images.map((img, i) => `<a href="${img}" target="_blank" rel="noopener noreferrer" aria-label="${lang === 'vi' ? 'Mở ảnh đầy đủ' : 'Open full image'} ${i + 1}"><img src="${img}" alt="${item.title} — ${lang === 'vi' ? 'ảnh' : 'photo'} ${i + 1}" loading="lazy" decoding="async"></a>`).join('')}</div>` : ''}${item.paragraphs.map(p => `<p>${p}</p>`).join('')}${item.source ? `<p class="source-note"><a href="${item.source}" target="_blank" rel="noopener noreferrer">${lang === 'vi' ? 'Nguồn tham khảo' : 'Reference source'}</a></p>` : ''}</div></details></article>`).join('')}</section>`).join('');
  }
  if (key === 'contact') {
    container.className = 'contact-page';
    const head = data.contact.head;
    const headLinks = (head.links || []).map((link) => `<a href="${link.url}" target="_blank" rel="noreferrer">${link.label}</a>`).join('');
    const labels = lang === 'vi'
      ? { office: 'Phòng làm việc', phone: 'Điện thoại', email: 'Email', address: 'Địa chỉ', hours: 'Giờ làm việc' }
      : { office: 'Office', phone: 'Phone', email: 'Email', address: 'Address', hours: 'Hours' };
    container.innerHTML = `<div class="contact-card reveal"><h2>${data.contact.title}</h2><p>${data.contact.lead}</p><a class="btn primary" href="mailto:${data.contact.email}">${data.contact.email}</a></div><div class="contact-details reveal"><p><strong>${head.title}</strong><br>${head.name}</p><p><strong>${labels.office}</strong><br>${head.office}</p><p><strong>${labels.phone}</strong><br><a href="tel:${head.phone}">${head.phone}</a></p><p><strong>${labels.email}</strong><br><a href="mailto:${head.email}">${head.email}</a></p><div class="profile-links">${headLinks}</div><p><strong>${labels.address}</strong><br>${data.contact.address}</p><a class="map-link" href="${data.contact.mapsUrl}" target="_blank" rel="noreferrer">${data.contact.mapsLabel}</a><p><strong>${labels.hours}</strong><br>${data.contact.hours}</p></div>`;
  }
}

function applyLanguage(lang) {
  const data = siteContent[lang];
  document.documentElement.lang = lang;
  localStorage.setItem('iml-language', lang);
  langToggle.textContent = lang === 'vi' ? '🇺🇸 EN' : '🇻🇳 VI';
  langToggle.setAttribute('aria-label', lang === 'vi' ? 'Chuyển sang tiếng Anh' : 'Switch to Vietnamese');
  const menuOpen = nav.classList.contains('is-open');
  navToggle.setAttribute('aria-label', menuOpen ? (lang === 'vi' ? 'Đóng trình đơn' : 'Close navigation') : (lang === 'vi' ? 'Mở trình đơn' : 'Open navigation'));
  const brand = document.querySelector('.brand');
  if (brand) brand.setAttribute('aria-label', lang === 'vi' ? 'Trang chủ Phòng Vật liệu vô cơ' : 'Inorganic Materials Laboratory home');
  const heroArt = document.querySelector('.hero-art');
  if (heroArt) {
    heroArt.src = lang === 'vi' ? 'assets/research-fields.svg?v=4' : 'assets/research-fields-en.svg?v=4';
    document.querySelector('[data-hero-mobile]').srcset = lang === 'vi' ? 'assets/research-fields-mobile.svg?v=4' : 'assets/research-fields-en-mobile.svg?v=4';
    heroArt.alt = lang === 'vi' ? 'Minh họa chiết tách đất hiếm, thủy luyện, vật liệu nano, xử lý chất thải công nghiệp và phân tích hóa học' : 'Illustrations of rare-earth extraction, hydrometallurgy, nanomaterials, industrial waste treatment and chemical analysis';
  }
  const pageTitles = { home: data.nav.home, research: data.nav.research, people: data.nav.people, publications: data.nav.publications, activities: data.nav.activities, contact: data.nav.contact, 'research-detail': data.research.title };
  document.title = `${pageTitles[document.body.dataset.page] || data.common.labName} | ${data.common.labName}`;
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.innerHTML = formatScientificText(readPath(data, element.dataset.i18n) || '');
  });
  document.querySelectorAll('[data-i18n-alt]').forEach(img => { img.alt = readPath(data, img.dataset.i18nAlt); });
  document.querySelectorAll('[data-render]').forEach((container) => renderList(container, container.dataset.render, lang));
  revealElements();
}

function revealElements() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}

const setHeaderState = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
setHeaderState();
window.addEventListener('scroll', setHeaderState, { passive: true });

navToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  const vi = getSavedLang() === 'vi';
  navToggle.setAttribute('aria-label', isOpen ? (vi ? 'Đóng trình đơn' : 'Close navigation') : (vi ? 'Mở trình đơn' : 'Open navigation'));
});

nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => nav.classList.remove('is-open')));
langToggle.addEventListener('click', () => applyLanguage(getSavedLang() === 'vi' ? 'en' : 'vi'));

applyLanguage(getSavedLang());
