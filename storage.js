const HISTORY_STORAGE_KEY = 'passpro-history';

export function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHistory(historyEntries) {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(historyEntries.slice(0, 20)));
}

export function addHistoryEntry(entry) {
  const current = loadHistory();
  const next = [{ id: Date.now(), password: entry.password, timestamp: entry.timestamp, ...entry }, ...current].slice(0, 20);
  saveHistory(next);
  return next;
}

export function searchHistory(entries, term) {
  if (!term) return entries;
  const value = term.toLowerCase();
  return entries.filter((entry) => (entry.password || '').toLowerCase().includes(value));
}

export function buildHistoryList(entries) {
  if (!entries.length) return '<div class="analysis-item">No history yet. Generate a password to start tracking it.</div>';
  return entries.map((entry) => `
    <div class="history-item">
      <div class="details">
        <div class="password-value">${entry.password}</div>
        <div class="secondary-copy">${new Date(entry.timestamp).toLocaleString()}</div>
      </div>
      <div class="history-actions">
        <button class="icon-button" data-copy="${entry.password}" aria-label="Copy password"><i class="fa-regular fa-copy"></i></button>
        <button class="icon-button" data-delete="${entry.id}" aria-label="Delete entry"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>
  `).join('');
}

export function clearHistoryEntries() {
  localStorage.removeItem(HISTORY_STORAGE_KEY);
}

export function exportHistory(format = 'txt') {
  const history = loadHistory();
  const blob = format === 'json'
    ? new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' })
    : new Blob([history.map((entry) => `${entry.password}\n${entry.timestamp}\n---`).join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `passpro-history.${format}`;
  anchor.click();
  URL.revokeObjectURL(url);
}
