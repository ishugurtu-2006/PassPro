export function initAnimations() {
  const animatedElements = document.querySelectorAll('[data-animate]');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  animatedElements.forEach((element) => observer.observe(element));

  document.querySelectorAll('button, a, input, textarea, .theme-chip, .accent-chip').forEach((element) => {
    element.addEventListener('click', (event) => {
      if (event.target.closest('.back-to-top')) return;
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      const rect = element.getBoundingClientRect();
      ripple.style.width = `${Math.max(rect.width, rect.height)}px`;
      ripple.style.height = ripple.style.width;
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      element.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  const cursorDot = document.querySelector('.cursor-dot');
  const cursorGlow = document.querySelector('.cursor-glow');

  window.addEventListener('mousemove', (event) => {
    cursorDot.style.left = `${event.clientX}px`;
    cursorDot.style.top = `${event.clientY}px`;
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });

  document.querySelectorAll('button, a, input, textarea').forEach((element) => {
    element.addEventListener('mouseenter', () => document.body.classList.add('cursor-active'));
    element.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
  });
}

export function initLoadingScreen() {
  const loadingScreen = document.querySelector('.loading-screen');
  const progress = document.querySelector('.loading-bar span');
  if (!loadingScreen || !progress) return;
  progress.style.width = '100%';
  window.setTimeout(() => {
    loadingScreen.classList.add('hide');
    window.setTimeout(() => loadingScreen.remove(), 550);
  }, 1400);
}
