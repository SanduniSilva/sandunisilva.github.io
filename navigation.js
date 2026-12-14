const siteHeader = document.querySelector('.site-header');
const page = document.documentElement;
const sectionLinks = Array.from(siteHeader.querySelectorAll('nav a[href^="#"]'), link => ({
  link,
  target: document.getElementById(link.hash.slice(1)),
})).filter(({ target }) => target);

let currentLink = null;
let pendingFrame = 0;

function updateCurrentSection() {
  pendingFrame = 0;
  const viewportBottom = window.scrollY + window.innerHeight;
  const reachedBottom = window.scrollY > 0 && Math.ceil(viewportBottom) >= page.scrollHeight;
  const activationLine = reachedBottom ? window.innerHeight : siteHeader.offsetHeight + 24;
  let nextLink = null;
  let nearestTop = -Infinity;

  for (const { link, target } of sectionLinks) {
    if (target.id === 'cv' && window.location.hash !== '#cv') continue;
    const top = target.getBoundingClientRect().top;
    if (top <= activationLine && top > nearestTop) {
      nextLink = link;
      nearestTop = top;
    }
  }

  if (nextLink === currentLink) return;
  currentLink?.removeAttribute('aria-current');
  nextLink?.setAttribute('aria-current', 'location');
  currentLink = nextLink;
}

function scheduleSectionUpdate() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(updateCurrentSection);
}

function updateHeaderHeight() {
  page.style.setProperty('--site-header-height', `${siteHeader.offsetHeight}px`);
  if (sectionLinks.length) scheduleSectionUpdate();
}

updateHeaderHeight();
new ResizeObserver(updateHeaderHeight).observe(siteHeader);

if (sectionLinks.length) {
  window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
  window.addEventListener('resize', scheduleSectionUpdate);
  window.addEventListener('hashchange', scheduleSectionUpdate);
}
