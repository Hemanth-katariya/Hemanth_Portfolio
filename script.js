document.addEventListener('DOMContentLoaded', () => {
  const q = (sel, root = document) => root.querySelector(sel);
  const qAll = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hamburger = q('#hamburger');
  const navMenu = q('#nav-menu');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
      const expanded = hamburger.classList.contains('active');
      hamburger.setAttribute('aria-expanded', String(expanded));
    });

    qAll('.nav-link').forEach(link =>
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      })
    );
  }

  qAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - offset);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  const navbar = q('#navbar');
  let lastScroll = window.pageYOffset || 0;
  let ticking = false;

  function onScroll() {
    if (!navbar) return;
    const currentScroll = window.pageYOffset || 0;
    if (currentScroll > 100) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    if (currentScroll > lastScroll && currentScroll > 500) {
      navbar.style.transform = 'translateY(-100%)';
    } else {
      navbar.style.transform = 'translateY(0)';
    }
    lastScroll = currentScroll <= 0 ? 0 : currentScroll;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (prefersReducedMotion) return;
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  const sections = qAll('section[id]');
  const navLinks = qAll('.nav-link');

  if ('IntersectionObserver' in window && sections.length) {
    const obsOptions = { root: null, rootMargin: '-35% 0px -35% 0px', threshold: 0 };
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const id = entry.target.getAttribute('id');
        const link = navLinks.find(a => a.getAttribute('href') === `#${id}`);
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    }, obsOptions);
    sections.forEach(sec => sectionObserver.observe(sec));
  } else {
    window.addEventListener('scroll', () => {
      let current = '';
      sections.forEach(section => {
        const top = section.offsetTop;
        if (window.pageYOffset >= top - 200) current = section.getAttribute('id');
      });
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href').slice(1) === current);
      });
    }, { passive: true });
  }

  const themeToggle = q('#theme-toggle');
  const themeIcon = themeToggle ? q('.theme-icon', themeToggle) : null;
  const stored = localStorage.getItem('theme');
  if (stored === 'dark') document.body.classList.add('dark-theme');

  if (themeToggle) {
    if (themeIcon) themeIcon.textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙';
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      const isDark = document.body.classList.contains('dark-theme');
      if (themeIcon) themeIcon.textContent = isDark ? '☀️' : '🌙';
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      themeToggle.setAttribute('aria-pressed', String(isDark));
    });
  }

  const scrollTopBtn = q('#scroll-top');
  if (scrollTopBtn) {
    const toggleScrollTop = () => {
      if (window.pageYOffset > 300) scrollTopBtn.classList.add('show');
      else scrollTopBtn.classList.remove('show');
    };
    window.addEventListener('scroll', toggleScrollTop, { passive: true });
    toggleScrollTop();
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const skillBars = qAll('.skill-progress');
  if ('IntersectionObserver' in window && skillBars.length) {
    const skillObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const bar = entry.target;
        const level = parseInt(bar.getAttribute('data-skill') || '0', 10);
        bar.style.transition = prefersReducedMotion ? 'none' : 'width 1.6s ease';
        bar.style.width = `${level}%`;
        obs.unobserve(bar);
      });
    }, { threshold: 0.3 });
    skillBars.forEach(bar => skillObserver.observe(bar));
  } else {
    skillBars.forEach(bar => {
      const level = parseInt(bar.getAttribute('data-skill') || '0', 10);
      bar.style.width = `${level}%`;
    });
  }

  const statNumbers = qAll('.stat-number');
  if (statNumbers.length) {
    const statsSection = q('.about-stats');
    if (statsSection && 'IntersectionObserver' in window) {
      const statsObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          statNumbers.forEach(el => animateCount(el));
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.35 });
      statsObserver.observe(statsSection);
    } else {
      statNumbers.forEach(el => animateCount(el));
    }
  }

  function animateCount(el) {
    const target = parseInt(el.getAttribute('data-target') || '0', 10);
    if (prefersReducedMotion || target <= 0) {
      el.textContent = String(target);
      return;
    }
    const duration = 1500;
    const start = performance.now();
    const startVal = 0;
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = easeOutCubic(progress);
      el.textContent = Math.floor(startVal + (target - startVal) * eased);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = String(target);
    }
    requestAnimationFrame(step);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  const contactForm = q('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const data = {};
      formData.forEach((v, k) => (data[k] = v));
      console.log('Form Data:', data);
      showNotification("Message sent successfully! I'll get back to you soon.", 'success');
      contactForm.reset();
    });
  }

  function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      background: ${type === 'success' ? 'var(--secondary-color)' : '#EF4444'};
      color: white;
      padding: 1rem 1.25rem;
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.12);
      z-index: 10000;
      max-width: 320px;
      font-weight: 600;
    `;
    document.body.appendChild(notification);
    notification.setAttribute('role', 'status');
    notification.setAttribute('aria-live', 'polite');
    setTimeout(() => {
      if (!notification) return;
      notification.style.transition = 'opacity 240ms ease, transform 240ms ease';
      notification.style.opacity = '0';
      notification.style.transform = 'translateX(12px)';
      setTimeout(() => {
        if (notification.parentNode) notification.parentNode.removeChild(notification);
      }, 250);
    }, 3000);
  }

  const heroTitleEl = q('.hero-title');
  if (heroTitleEl && !prefersReducedMotion) {
    const titles = ['Full Stack Developer', 'Problem Solver', 'Tech Enthusiast', 'Creative Coder'];
    let titleIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timeoutId = null;

    function tick() {
      const current = titles[titleIndex];
      if (!deleting) {
        charIndex++;
        heroTitleEl.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          timeoutId = setTimeout(tick, 1400);
          return;
        }
      } else {
        charIndex--;
        heroTitleEl.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          titleIndex = (titleIndex + 1) % titles.length;
          timeoutId = setTimeout(tick, 400);
          return;
        }
      }
      timeoutId = setTimeout(tick, deleting ? 60 : 90);
    }

    setTimeout(tick, 900);
    window.addEventListener('beforeunload', () => clearTimeout(timeoutId));
  }

  const heroSection = q('.hero');
  const heroBg = q('.image-background');

  if (!prefersReducedMotion && (heroSection || heroBg)) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset || 0;
      const speed = 0.15;
      if (heroSection) heroSection.style.transform = `translateY(${scrolled * speed}px)`;
      if (heroBg) heroBg.style.transform = `translateY(${scrolled * -speed}px) rotate(${scrolled * 0.01}deg)`;
    }, { passive: true });
  }

  const style = document.createElement('style');
  style.textContent = `
    :focus { outline: 3px solid rgba(79,70,229,0.15); outline-offset: 3px; }
    .nav-link.active { color: var(--primary-color); }
    .nav-link.active::after { width: 100%; }
  `;
  document.head.appendChild(style);
});
