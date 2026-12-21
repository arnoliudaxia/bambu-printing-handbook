(() => {
  const nav = document.querySelector('.page-toc');
  const toggle = document.querySelector('.toc-toggle');
  if (!nav || !toggle) return;

  // The drawer only exists on small screens; on desktop the TOC is a plain sidebar.
  const compact = window.matchMedia('(max-width: 720px)');
  const isOpen = () => nav.classList.contains('is-open');

  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '收起目录' : '打开目录');
    // A closed drawer is off-screen, so keep its links out of the tab order.
    nav.inert = compact.matches && !open;
  }

  function sync() {
    if (compact.matches) {
      setOpen(false);
      return;
    }
    nav.classList.remove('is-open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    nav.inert = false;
  }

  toggle.addEventListener('click', () => {
    const open = !isOpen();
    setOpen(open);
    if (open) nav.querySelector('a')?.focus();
  });

  nav.addEventListener('click', event => {
    if (compact.matches && event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    toggle.focus();
  });

  document.addEventListener('click', event => {
    if (!isOpen() || nav.contains(event.target) || toggle.contains(event.target)) return;
    setOpen(false);
  });

  compact.addEventListener('change', sync);
  sync();
})();
