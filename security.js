export function analyzePassword(password) {
  const length = password.length;
  const uppercase = (password.match(/[A-Z]/g) || []).length;
  const lowercase = (password.match(/[a-z]/g) || []).length;
  const numbers = (password.match(/\d/g) || []).length;
  const symbols = (password.match(/[^a-zA-Z0-9]/g) || []).length;

  let entropy = length * 4;
  if (uppercase > 0) entropy += 10;
  if (lowercase > 0) entropy += 10;
  if (numbers > 0) entropy += 10;
  if (symbols > 0) entropy += 20;

  const repeatedChars = /(.).\1/.test(password);
  const keyboardPatterns = /(123|qwerty|asdf|zxcv|password)/i.test(password);
  const commonWords = password.match(/(password|admin|letmein|welcome|qwerty)/gi) || [];

  const suggestions = [];
  if (length < 16) suggestions.push('Increase password length to at least 16 characters.');
  if (uppercase === 0) suggestions.push('Add uppercase characters to increase complexity.');
  if (numbers === 0) suggestions.push('Include numbers for stronger entropy.');
  if (symbols === 0) suggestions.push('Use at least one symbol to diversify character classes.');
  if (repeatedChars) suggestions.push('Avoid repeated characters and common substitutions.');
  if (keyboardPatterns) suggestions.push('Avoid keyboard-based patterns such as qwerty or 1234.');
  if (commonWords.length) suggestions.push('Remove common dictionary words and predictable phrases.');
  if (!suggestions.length) suggestions.push('This password looks strong and varied.');

  return {
    length,
    uppercase,
    lowercase,
    numbers,
    symbols,
    entropy,
    repeatedChars,
    keyboardPatterns,
    suggestions,
  };
}

export function getStrengthInfo(password) {
  let score = 0;
  const length = password.length;
  const includesUpper = /[A-Z]/.test(password);
  const includesLower = /[a-z]/.test(password);
  const includesNumber = /\d/.test(password);
  const includesSymbol = /[^A-Za-z0-9]/.test(password);
  const hasRepeated = /(.)\1{2,}/.test(password);
  const hasSequence = /(012|123|234|345|456|567|678|789|abc|bcd|cde|qwerty)/i.test(password);

  score += Math.min(30, length * 2);
  if (includesUpper) score += 10;
  if (includesLower) score += 10;
  if (includesNumber) score += 15;
  if (includesSymbol) score += 20;
  if (!hasRepeated && !hasSequence) score += 15;

  const normalized = Math.min(100, Math.max(0, score));
  const label = normalized >= 95 ? 'Military Grade' : normalized >= 80 ? 'Very Strong' : normalized >= 65 ? 'Strong' : normalized >= 45 ? 'Medium' : normalized >= 25 ? 'Weak' : 'Very Weak';
  const crackTime = normalized >= 95 ? 'Millions of Years' : normalized >= 80 ? '500 Years' : normalized >= 65 ? '2 Years' : normalized >= 45 ? '2 Hours' : 'Instant';

  return {
    score: normalized,
    label,
    crackTime,
    entropy: length * 4 + (includesUpper ? 10 : 0) + (includesLower ? 10 : 0) + (includesNumber ? 10 : 0) + (includesSymbol ? 16 : 0),
    recommendation: normalized < 70 ? 'Add a few more characters and mix categories.' : 'This password is resistant to common attacks.',
  };
}
