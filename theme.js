export function initTheme() {
  const saved = localStorage.getItem('passpro-theme') || 'dark';
  const accent = localStorage.getItem('passpro-accent') || 'blue';
  setThemeMode(saved);
  setAccentColor(accent);
}

export function setThemeMode(mode) {
  const root = document.documentElement;
  const body = document.body;
  if (mode === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  } else {
    root.setAttribute('data-theme', mode);
  }
  body.classList.toggle('light-theme', root.getAttribute('data-theme') === 'light');
  localStorage.setItem('passpro-theme', mode);
  document.querySelectorAll('[data-theme-option]').forEach((button) => {
    button.classList.toggle('active', button.getAttribute('data-theme-option') === mode);
  });
}

export function setAccentColor(accent) {
  document.documentElement.style.setProperty('--accent-color', accent === 'blue' ? '#3b82f6' : accent === 'purple' ? '#8b5cf6' : accent === 'green' ? '#10b981' : accent === 'red' ? '#ef4444' : '#ec4899');
  document.documentElement.style.setProperty('--accent-2', accent === 'blue' ? '#8b5cf6' : accent === 'purple' ? '#3b82f6' : accent === 'green' ? '#22c55e' : accent === 'red' ? '#f97316' : '#f43f5e');
  localStorage.setItem('passpro-accent', accent);
  document.querySelectorAll('[data-accent-option]').forEach((button) => {
    button.classList.toggle('active', button.getAttribute('data-accent-option') === accent);
  });
}
