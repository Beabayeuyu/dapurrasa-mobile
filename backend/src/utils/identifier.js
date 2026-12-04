const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isEmail(value) {
  return EMAIL_REGEX.test(String(value || '').trim());
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

/**
 * Menormalkan nomor telepon Indonesia menjadi format 08xxxxxxxxxx.
 * Contoh: +62 812-3456-7890 -> 081234567890
 */
function normalizePhone(value) {
  let digits = String(value || '').replace(/\D/g, '');

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.startsWith('62')) {
    digits = `0${digits.slice(2)}`;
  } else if (digits.startsWith('8')) {
    digits = `0${digits}`;
  }

  return digits;
}

function isValidPhone(value) {
  return /^0\d{8,14}$/.test(normalizePhone(value));
}

/**
 * Menentukan apakah input pengguna berupa email atau nomor telepon.
 * @returns {{ type: 'email', email: string } | { type: 'phone', phone_number: string } | { type: 'unknown' }}
 */
function resolveIdentifier(value) {
  const raw = String(value || '').trim();

  if (!raw) {
    return { type: 'unknown' };
  }
  if (isEmail(raw)) {
    return { type: 'email', email: normalizeEmail(raw) };
  }

  const phone = normalizePhone(raw);
  if (isValidPhone(phone)) {
    return { type: 'phone', phone_number: phone };
  }

  return { type: 'unknown' };
}

module.exports = {
  isEmail,
  normalizeEmail,
  normalizePhone,
  isValidPhone,
  resolveIdentifier,
};
