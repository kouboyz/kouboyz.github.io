const byId = id => document.getElementById(id);

async function loadData(name) {
  const response = await fetch(`data/${name}.json`);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response.json();
}

function externalLink(url, content) {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.append(content);
  return link;
}

function renderProfile(profile) {
  const heading = document.querySelector('h1');
  heading.textContent = profile.nameJa || profile.name;
  if (profile.nameJa) {
    const english = document.createElement('span');
    english.textContent = profile.name;
    heading.append(english);
  }
  byId('qr-name').textContent = profile.nameJa || profile.name;
  byId('qr-company').textContent = profile.company || '';
  byId('qr-role').textContent = profile.role || '';
  byId('hero-org').textContent = [profile.company, profile.role].filter(Boolean).join('　');
  byId('hero-bio').textContent = profile.bio;

  const labels = { github: 'GitHub', x: 'X', linkedin: 'LinkedIn', zenn: 'Zenn', qiita: 'Qiita' };
  for (const [key, url] of Object.entries(profile.links ?? {})) {
    if (!url) continue;
    const label = labels[key] || key;
    const link = externalLink(url, label);
    if (key === 'github' || key === 'x') {
      const icon = byId('social-icon').content.firstElementChild.cloneNode(true);
      const size = key === 'github' ? 21 : 18;
      icon.setAttribute('width', size);
      icon.setAttribute('height', size);
      icon.querySelector('use').setAttribute('href', `assets/social.svg#${key}`);
      link.replaceChildren(icon);
      link.setAttribute('aria-label', `${label}（新しいタブで開く）`);
      link.title = label;
    }
    byId('hero-links').append(link);
  }
}

function renderProducts(products) {
  if (!products.length) {
    byId('products').hidden = byId('product-link').hidden = true;
    return;
  }

  const rail = byId('rail');
  const prev = byId('prev');
  const next = byId('next');
  byId('product-count').textContent = products.length;
  const cards = products.map(product => {
    const card = byId('product-card').content.firstElementChild.cloneNode(true);
    card.href = product.url;
    card.querySelector('img').src = product.imageUrl;
    card.querySelector('h3').textContent = product.name;
    card.querySelector('p').textContent = product.description;
    return card;
  });
  rail.append(...cards);

  function updateControls() {
    const end = rail.scrollWidth - rail.clientWidth;
    byId('controls').hidden = end <= 1;
    prev.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft >= end - 1;
    rail.classList.toggle('has-next', !next.disabled);
  }

  // 末尾のスクロール位置はカードの左端と一致するとは限らない。
  function move(direction) {
    const offsets = cards.map(card => card.offsetLeft);
    if (direction < 0) offsets.reverse();
    const target = offsets.find(x => direction * (x - rail.scrollLeft) > 1);
    rail.scrollTo({
      left: target ?? (direction > 0 ? rail.scrollWidth : 0),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    cards[cards.indexOf(event.target) + step]?.focus();
  });
  rail.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(rail);
  updateControls();
}

function entry(item, subtitle) {
  const row = document.createElement('article');
  row.className = 'py-3.5 border-b border-gray-200 min-[701px]:grid grid-cols-[82px_1fr_auto] gap-3 text-sm';
  const date = document.createElement('time');
  date.className = 'text-[13px] text-gray-600 tabular-nums';
  date.dateTime = item.date;
  date.textContent = item.date.replaceAll('-', '.');

  const body = document.createElement('div');
  const title = document.createElement('h3');
  title.className = 'font-medium leading-relaxed';
  title.append(externalLink(item.url, item.title));
  const source = document.createElement('p');
  source.className = 'text-xs text-gray-600 mt-1';
  source.textContent = subtitle;
  body.append(title, source);
  row.append(date, body);
  return row;
}

function renderTalks(talks, articles) {
  const limit = 4;
  const details = document.querySelector('#talks details');
  if (talks.length > limit) {
    details.hidden = false;
    byId('more-talks').textContent = `ほかの登壇（${talks.length - limit}件） ＋`;
  }

  talks.forEach((talk, index) => {
    const row = entry(talk, talk.event);
    const links = document.createElement('div');
    links.className = 'talk-links flex flex-wrap gap-3 items-center text-[13px]';
    if (talk.slidesUrl) links.append(externalLink(talk.slidesUrl, '資料'));
    if (talk.videoUrl) links.append(externalLink(talk.videoUrl, '動画'));
    for (const report of articles.filter(article => article.talkUrl === talk.url)) {
      const link = externalLink(report.url, 'レポート');
      link.title = report.title;
      link.className = 'report';
      links.append(link);
    }
    if (links.childElementCount) row.append(links);
    byId(index < limit ? 'talks-list' : 'past-talks').append(row);
  });

  for (const article of articles) {
    if (talks.some(talk => talk.url === article.talkUrl)) continue;
    byId('articles').hidden = false;
    byId('articles-list').append(entry(article, article.platform));
  }
}

function renderBadges(badges) {
  for (const badge of badges) {
    const icon = document.createElement('img');
    icon.src = badge.imageUrl;
    icon.alt = badge.name;
    icon.width = icon.height = 48;
    icon.className = 'size-12 object-contain';
    const link = externalLink(badge.badgeUrl, icon);
    link.className = 'rounded-md hover:opacity-75 focus-visible:outline-offset-4';
    link.title = badge.issuer;
    byId('badges-list').append(link);
  }
}

// 全記事が登壇に紐づく場合も、既存の #articles リンクを最初のレポートに案内する。
function scrollToSection() {
  let target = byId(location.hash.slice(1));
  if (target?.id === 'articles' && target.hidden) {
    target = document.querySelector('.report');
    const details = target?.closest('details');
    if (details) details.open = true;
  }
  target?.scrollIntoView();
}

byId('footer-year').textContent = new Date().getFullYear();

const qr = byId('qr-modal');
byId('qr-btn').addEventListener('click', () => qr.showModal());
qr.addEventListener('click', event => { if (event.target === qr) qr.close(); });

byId('tonkatsu-btn').addEventListener('click', () => {
  const emojis = ['🍱', '🥩', '🐷', '🍚'];
  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      const el = document.createElement('span');
      el.className = 'tonkatsu-drop';
      el.setAttribute('aria-hidden', 'true');
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = Math.random() * 100 + 'vw';
      el.style.fontSize = (1.2 + Math.random() * 1.8) + 'rem';
      el.style.animationDuration = (1.5 + Math.random() * 2) + 's';
      document.body.append(el);
      el.addEventListener('animationend', () => el.remove());
    }, i * 60);
  }
});

async function init() {
  const [profile, products, talks, articles, badges] = await Promise.all(
    ['profile', 'products', 'talks', 'articles', 'badges'].map(name =>
      loadData(name).catch(error => {
        console.error(error);
        return name === 'profile' ? null : [];
      })
    )
  );
  if (profile) renderProfile(profile);
  renderProducts(products);
  renderTalks(talks, articles);
  renderBadges(badges);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });
  document.querySelectorAll('.fade-in').forEach(section => observer.observe(section));
  scrollToSection();
  window.addEventListener('hashchange', scrollToSection);
}

init();
