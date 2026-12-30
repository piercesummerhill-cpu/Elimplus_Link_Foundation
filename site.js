(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menuButton = document.querySelector('.menu');
  const navigation = document.querySelector('#nav');

  const closeMenu = (returnFocus = false) => {
    if (!menuButton || !navigation) return;
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.querySelectorAll('details[open]').forEach((group) => group.removeAttribute('open'));
    if (returnFocus) menuButton.focus();
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      if (isOpen) closeMenu();
      else {
        navigation.classList.add('open');
        menuButton.setAttribute('aria-expanded', 'true');
      }
    });
    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (menuButton.getAttribute('aria-expanded') === 'true' &&
          !navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') closeMenu(true);
    });
  }

  const revealItems = document.querySelectorAll('main section');
  const revealObserver = !reduceMotion && 'IntersectionObserver' in window
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' })
    : null;
  revealItems.forEach((item, index) => {
    item.classList.add('reveal');
    item.style.setProperty('--reveal-index', index);
    if (revealObserver) revealObserver.observe(item);
    else item.classList.add('is-visible');
  });
  document.querySelector('main')?.classList.add('motion-ready');
  document.body.classList.add('motion-ready');

  // Kinetic headline entrance: visual word spans, with the original heading retained for assistive technology.
  document.querySelectorAll('main h1').forEach((heading) => {
    if (reduceMotion || heading.querySelector('.kinetic-word')) return;
    const original = heading.textContent.trim();
    heading.setAttribute('aria-label', original);
    heading.textContent = '';
    original.split(/\s+/).forEach((word, index, words) => {
      const span = document.createElement('span');
      span.className = 'kinetic-word';
      span.style.setProperty('--word-index', index);
      span.setAttribute('aria-hidden', 'true');
      span.textContent = word + (index < words.length - 1 ? ' ' : '');
      heading.appendChild(span);
    });
  });

  // Gentle scroll-linked depth on hero decoration and floating feature panels.
  if (!reduceMotion && document.querySelector('.hero')) {
    let ticking = false;
    const updateParallax = () => {
      const viewportHeight = window.innerHeight || 1;
      document.querySelectorAll('.hero').forEach((hero) => {
        const rect = hero.getBoundingClientRect();
        const progress = Math.max(-1, Math.min(1, (viewportHeight - rect.top) / (viewportHeight + rect.height) - 0.5));
        const card = hero.querySelector('.hero-card');
        if (card) card.style.setProperty('--parallax-y', (progress * -13).toFixed(1) + 'px');
        hero.style.setProperty('--parallax-before-y', (progress * -18).toFixed(1) + 'px');
        hero.style.setProperty('--parallax-after-y', (progress * 12).toFixed(1) + 'px');
      });
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateParallax();
  }

  const filterButtons = document.querySelectorAll('[data-project-filter]');
  const projectSections = document.querySelectorAll('[data-project-status]');
  const filterStatus = document.querySelector('.filter-status');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.projectFilter;
      filterButtons.forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle('is-active', active);
        candidate.setAttribute('aria-pressed', String(active));
      });
      projectSections.forEach((section) => {
        section.hidden = filter !== 'all' && section.dataset.projectStatus !== filter;
      });
      if (filterStatus) {
        filterStatus.textContent = filter === 'all'
          ? 'Showing all project categories.'
          : 'Showing ' + filter + ' projects.';
      }
    });
  });

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  document.querySelectorAll('form[data-email-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const subject = encodeURIComponent(form.dataset.subject || 'Website enquiry for ElimuPlus-Link Foundation');
      const body = encodeURIComponent(Array.from(data.entries()).map(([key, value]) => key + ': ' + value).join('\n'));
      window.location.href = 'mailto:info@elimupluslinkfoundation.com?subject=' + subject + '&body=' + body;
      const notice = form.querySelector('.form-note');
      if (notice) notice.textContent = 'Your email application should open with the enquiry prepared. Please send the message from your email application. This form does not submit directly to the Foundation.';
    });
  });
})();