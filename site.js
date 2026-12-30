(() => {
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
      if (isOpen) {
        closeMenu();
      } else {
        navigation.classList.add('open');
        menuButton.setAttribute('aria-expanded', 'true');
      }
    });

    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (
        menuButton.getAttribute('aria-expanded') === 'true' &&
        !navigation.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });
  }


  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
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
      const subject = encodeURIComponent(
        form.dataset.subject || 'Website enquiry for ElimuPlus-Link Foundation'
      );
      const body = encodeURIComponent(
        Array.from(data.entries())
          .map(([key, value]) => key + ': ' + value)
          .join('\n')
      );
      window.location.href =
        'mailto:info@elimupluslinkfoundation.com?subject=' + subject + '&body=' + body;

      const notice = form.querySelector('.form-note');
      if (notice) {
        notice.textContent =
          'Your email application should open with the enquiry prepared. Please send the message from your email application. This form does not submit directly to the Foundation.';
      }
    });
  });
})();
