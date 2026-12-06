const tocLinks = [...document.querySelectorAll('#ams-toc a')];
const tocTargets = tocLinks.map(link => document.getElementById(link.hash.slice(1)));

function updateToc() {
  const threshold = Math.min(180, window.innerHeight * .25);
  let active = 0;
  tocTargets.forEach((target, index) => {
    if (target.getBoundingClientRect().top <= threshold) active = index;
  });
  tocLinks.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

window.addEventListener('scroll', updateToc, { passive: true });
window.addEventListener('resize', updateToc);
window.addEventListener('load', updateToc);
updateToc();
