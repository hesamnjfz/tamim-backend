const FA_DIGITS: Record<string, string> = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

export function normalizeIranMobile(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, '');
  const latin = trimmed
    .replace(/[\u06F0-\u06F9\u0660-\u0669]/g, (c) => {
      const mapped = FA_DIGITS[c];
      return mapped ?? c;
    })
    .replace(/\D/g, '');

  if (latin.startsWith('0098')) {
    return '0' + latin.slice(4);
  }
  if (latin.startsWith('+98')) {
    return '0' + latin.slice(3);
  }
  if (latin.startsWith('98') && latin.length === 12) {
    return '0' + latin.slice(2);
  }
  if (latin.startsWith('9') && latin.length === 10) {
    return '0' + latin;
  }
  return latin;
}

/** ۹۱xxxxxxxx — ۱۰ رقم ملی */
export function isIranMobile(mobileNorm: string): boolean {
  return /^09\d{9}$/.test(mobileNorm);
}
