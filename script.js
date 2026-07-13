import { initAnimations, initLoadingScreen } from './animations.js';
import { analyzePassword, getStrengthInfo } from './security.js';
import { addHistoryEntry, buildHistoryList, clearHistoryEntries, exportHistory, loadHistory, saveHistory, searchHistory } from './storage.js';
import { initTheme, setThemeMode, setAccentColor } from './theme.js';

const lengthInput = document.getElementById('passwordLength');
const lengthValue = document.getElementById('lengthValue');
const passwordOutput = document.getElementById('passwordOutput');
const heroPreview = document.getElementById('heroPreview');
const generateBtn = document.getElementById('generateBtn');
const regenerateBtn = document.getElementById('regenerateButton');
const copyButton = document.getElementById('copyButton');
const toggleVisibility = document.getElementById('toggleVisibility');
const shareButton = document.getElementById('shareButton');
const favoriteButton = document.getElementById('favoriteButton');
const strengthFill = document.getElementById('strengthFill');
const strengthText = document.getElementById('strengthText');
const strengthScore = document.getElementById('strengthScore');
const entropyBits = document.getElementById('entropyBits');
const estimatedTime = document.getElementById('estimatedTime');
const entropyHint = document.getElementById('entropyHint');
const passwordNotes = document.getElementById('passwordNotes');
const historySearch = document.getElementById('historySearch');
const historyList = document.getElementById('historyList');
const exportTxt = document.getElementById('exportTxt');
const exportJson = document.getElementById('exportJson');
const clearHistoryBtn = document.getElementById('clearHistory');
const analyzerInput = document.getElementById('analyzerInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const analysisLength = document.getElementById('analysisLength');
const analysisUpper = document.getElementById('analysisUpper');
const analysisLower = document.getElementById('analysisLower');
const analysisNumbers = document.getElementById('analysisNumbers');
const analysisSymbols = document.getElementById('analysisSymbols');
const analysisEntropy = document.getElementById('analysisEntropy');
const analysisSuggestions = document.getElementById('analysisSuggestions');
const backToTop = document.getElementById('backToTop');
const installButton = document.getElementById('installButton');
const themeSwitcher = document.getElementById('themeSwitcher');
const accentSwitcher = document.getElementById('accentSwitcher');
const fontSizeRange = document.getElementById('fontSizeRange');
const animationsToggle = document.getElementById('animationsToggle');
const soundToggle = document.getElementById('soundToggle');

let currentPassword = '';
let currentVisible = true;
let deferredInstallPrompt = null;
let historyEntries = loadHistory();

function loadFavorites() {
  try {
    return JSON.parse(localStorage.getItem('passpro-favorites') || '[]');
  } catch {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem('passpro-favorites', JSON.stringify(favorites));
}

function createPasswordOptions() {
  const options = {
    length: Number(lengthInput.value),
    useUppercase: document.getElementById('useUppercase').checked,
    useLowercase: document.getElementById('useLowercase').checked,
    useNumbers: document.getElementById('useNumbers').checked,
    useSymbols: document.getElementById('useSymbols').checked,
    useSpaces: document.getElementById('useSpaces').checked,
    excludeSimilar: document.getElementById('excludeSimilar').checked,
    avoidAmbiguous: document.getElementById('avoidAmbiguous').checked,
    includeCustomWords: document.getElementById('includeCustomWords').checked,
    customPrefix: document.getElementById('customPrefix').value.trim(),
    customSuffix: document.getElementById('customSuffix').value.trim(),
    customWords: document.getElementById('customWords').value.trim(),
    pronounceable: document.getElementById('pronounceable').checked,
    passphraseMode: document.getElementById('passphraseMode').checked,
    wordGenerator: document.getElementById('wordGenerator').checked,
  };

  return options;
}

function secureRandomInt(max) {
  const value = crypto.getRandomValues(new Uint32Array(1))[0];
  return value % max;
}

function applyPasswordToUi(password, options = null) {
  currentPassword = password;
  passwordOutput.value = password;
  heroPreview.textContent = password;
  const strength = getStrengthInfo(password);
  const entropyEstimate = Math.round(strength.entropy);
  const crackTime = strength.crackTime;
  strengthFill.style.width = `${strength.score}%`;
  strengthText.textContent = strength.label;
  strengthScore.textContent = `${strength.score}/100`;
  entropyBits.textContent = `${entropyEstimate} bits`;
  estimatedTime.textContent = crackTime;
  entropyHint.textContent = `${strength.score >= 90 ? 'Military grade' : 'A stronger password slows attackers dramatically.'}`;
  passwordNotes.textContent = `${strength.label} · ${options?.length ?? password.length} chars · ${strength.recommendation}`;
  if (passwordOutput.value) {
    passwordOutput.type = currentVisible ? 'text' : 'password';
  }
}

function ensureAtLeastOneCategory(charset, options) {
  const categories = [];
  if (options.useUppercase) categories.push('uppercase');
  if (options.useLowercase) categories.push('lowercase');
  if (options.useNumbers) categories.push('numbers');
  if (options.useSymbols) categories.push('symbols');
  if (options.useSpaces) categories.push('spaces');
  return categories;
}

function generateSecurePassword(options = createPasswordOptions()) {
  const pool = [];
  const required = [];
  if (options.useLowercase) {
    const charSet = 'abcdefghijklmnopqrstuvwxyz';
    pool.push(...charSet.split(''));
    required.push(charSet[secureRandomInt(charSet.length)]);
  }
  if (options.useUppercase) {
    const charSet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    pool.push(...charSet.split(''));
    required.push(charSet[secureRandomInt(charSet.length)]);
  }
  if (options.useNumbers) {
    const charSet = '0123456789';
    pool.push(...charSet.split(''));
    required.push(charSet[secureRandomInt(charSet.length)]);
  }
  if (options.useSymbols) {
    const charSet = '!@#$%^&*()-_=+[]{}<>?/|';
    pool.push(...charSet.split(''));
    required.push(charSet[secureRandomInt(charSet.length)]);
  }
  if (options.useSpaces) {
    pool.push(' ');
    required.push(' ');
  }

  if (options.excludeSimilar) {
    const similar = 'iloO01';
    const filtered = pool.filter((char) => !similar.includes(char));
    pool.splice(0, pool.length, ...filtered);
  }

  if (options.avoidAmbiguous) {
    const ambiguous = '0O1lI';
    const filtered = pool.filter((char) => !ambiguous.includes(char));
    pool.splice(0, pool.length, ...filtered);
  }

  if (pool.length === 0) {
    pool.push(...'abcdefghijklmnopqrstuvwxyz'.split(''));
  }

  const prefix = options.customPrefix || '';
  const suffix = options.customSuffix || '';
  const words = options.customWords.split(/\s+/).filter(Boolean);
  let passwordChars = [];
  const availableLength = Math.max(8, options.length - prefix.length - suffix.length);

  if (options.passphraseMode) {
    const termPool = words.length ? words : ['storm', 'quantum', 'ember', 'nova', 'river', 'harbor'];
    const segments = [];
    for (let i = 0; i < Math.max(2, Math.ceil(availableLength / 8)); i += 1) {
      const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0] % termPool.length;
      segments.push(termPool[randomIndex]);
    }
    passwordChars = `${prefix}${segments.join('-')}${suffix}`.split('');
    return passwordChars.join('');
  }

  if (options.pronounceable) {
    const syllables = ['ra', 'li', 've', 'na', 'po', 'jo', 'qu', 'ru', 'ke', 'mi', 'sa', 'to'];
    const generated = [];
    const target = Math.max(8, options.length);
    for (let i = 0; i < target; i += 1) {
      const index = crypto.getRandomValues(new Uint32Array(1))[0] % syllables.length;
      generated.push(syllables[index]);
    }
    return `${prefix}${generated.join('').slice(0, target)}${suffix}`;
  }

  for (let i = 0; i < required.length; i += 1) {
    passwordChars.push(required[i]);
  }

  while (passwordChars.length < availableLength) {
    const index = crypto.getRandomValues(new Uint32Array(1))[0] % pool.length;
    passwordChars.push(pool[index]);
  }

  const characters = passwordChars.filter((char) => char !== undefined && char !== null);
  const shuffled = [];
  const values = new Uint32Array(characters.length);
  crypto.getRandomValues(values);
  for (let i = 0; i < characters.length; i += 1) {
    const index = values[i] % (characters.length - i);
    shuffled.push(characters.splice(index, 1)[0]);
  }

  let result = `${prefix}${shuffled.join('')}${suffix}`;
  if (result.length < options.length) {
    result = result.padEnd(options.length, '~');
  }
  return result.slice(0, options.length);
}

function playSound(type = 'generate') {
  if (!soundToggle.checked) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const context = new AudioCtx();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.type = 'sine';
  oscillator.frequency.value = type === 'copy' ? 760 : 520;
  gain.gain.value = 0.04;
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.13);
  oscillator.stop(context.currentTime + 0.13);
  context.close();
}

function updateHistory() {
  historyEntries = loadHistory();
  const filtered = searchHistory(historyEntries, historySearch.value);
  historyList.innerHTML = buildHistoryList(filtered);
  historyList.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => {
      const password = button.getAttribute('data-copy');
      navigator.clipboard.writeText(password).then(() => playSound('copy'));
    });
  });
  historyList.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = Number(button.getAttribute('data-delete'));
      historyEntries = historyEntries.filter((entry) => entry.id !== id);
      saveHistory(historyEntries);
      updateHistory();
    });
  });
}

function setPasswordVisibility(show) {
  currentVisible = show;
  passwordOutput.type = show ? 'text' : 'password';
  toggleVisibility.innerHTML = show ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
}

function generateAndStore() {
  const options = createPasswordOptions();
  const password = generateSecurePassword(options);
  applyPasswordToUi(password, options);
  addHistoryEntry({ password, timestamp: new Date().toISOString() });
  historyEntries = loadHistory();
  updateHistory();
  playSound('generate');
}

function copyCurrentPassword() {
  if (!currentPassword) return;
  navigator.clipboard.writeText(currentPassword).then(() => {
    playSound('copy');
    passwordNotes.textContent = 'Password copied to clipboard.';
  });
}

function shareCurrentPassword() {
  if (!currentPassword) return;
  if (navigator.share) {
    navigator.share({ title: 'PassPro Password', text: currentPassword }).catch(() => {});
  } else {
    copyCurrentPassword();
  }
}

function analyzeCurrentPassword() {
  const password = analyzerInput.value.trim();
  const analysis = analyzePassword(password);
  analysisLength.textContent = analysis.length;
  analysisUpper.textContent = analysis.uppercase;
  analysisLower.textContent = analysis.lowercase;
  analysisNumbers.textContent = analysis.numbers;
  analysisSymbols.textContent = analysis.symbols;
  analysisEntropy.textContent = `${analysis.entropy.toFixed(0)} bits`;
  analysisSuggestions.innerHTML = analysis.suggestions.map((suggestion) => `<div>${suggestion}</div>`).join('');
}

function installApp() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
}

lengthInput.addEventListener('input', () => {
  lengthValue.textContent = lengthInput.value;
});

generateBtn.addEventListener('click', generateAndStore);
regenerateBtn.addEventListener('click', generateAndStore);
copyButton.addEventListener('click', copyCurrentPassword);
toggleVisibility.addEventListener('click', () => setPasswordVisibility(!currentVisible));
shareButton.addEventListener('click', shareCurrentPassword);
favoriteButton.addEventListener('click', () => {
  const favorites = loadFavorites();
  if (!currentPassword) return;
  if (!favorites.includes(currentPassword)) {
    favorites.push(currentPassword);
    saveFavorites(favorites);
  }
  favoriteButton.innerHTML = '<i class="fa-solid fa-star"></i>';
  passwordNotes.textContent = `Password bookmarked (${favorites.length} saved).`;
});

analyzeBtn.addEventListener('click', analyzeCurrentPassword);
exportTxt.addEventListener('click', () => exportHistory('txt'));
exportJson.addEventListener('click', () => exportHistory('json'));
clearHistoryBtn.addEventListener('click', () => {
  clearHistoryEntries();
  historyEntries = [];
  updateHistory();
});
historySearch.addEventListener('input', updateHistory);

window.addEventListener('keydown', (event) => {
  if (event.ctrlKey && event.key.toLowerCase() === 'g') {
    event.preventDefault();
    generateAndStore();
  }
  if (event.ctrlKey && event.key.toLowerCase() === 'c') {
    event.preventDefault();
    copyCurrentPassword();
  }
  if (event.ctrlKey && event.key.toLowerCase() === 'h') {
    event.preventDefault();
    document.getElementById('history').scrollIntoView({ behavior: 'smooth' });
  }
  if (event.ctrlKey && event.key.toLowerCase() === 't') {
    event.preventDefault();
    const currentMode = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = currentMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
  }
});

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
installButton.addEventListener('click', installApp);

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.style.display = 'inline-flex';
});

window.addEventListener('appinstalled', () => {
  installButton.style.display = 'none';
});

themeSwitcher.addEventListener('click', (event) => {
  const button = event.target.closest('[data-theme-option]');
  if (!button) return;
  const option = button.getAttribute('data-theme-option');
  setThemeMode(option);
});

accentSwitcher.addEventListener('click', (event) => {
  const button = event.target.closest('[data-accent-option]');
  if (!button) return;
  const option = button.getAttribute('data-accent-option');
  setAccentColor(option);
});

fontSizeRange.addEventListener('input', () => {
  document.documentElement.style.setProperty('--font-size-base', `${fontSizeRange.value}px`);
});

animationsToggle.addEventListener('change', () => {
  document.body.classList.toggle('reduce-motion', !animationsToggle.checked);
});

soundToggle.addEventListener('change', () => {
  if (soundToggle.checked) playSound('generate');
});

initTheme();
initAnimations();
initLoadingScreen();
setPasswordVisibility(true);
lengthValue.textContent = lengthInput.value;
generateAndStore();
updateHistory();
analyzeCurrentPassword();
