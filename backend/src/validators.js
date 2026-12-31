'use strict';

function cleanString(val, maxLen = 64) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanDomain(val) {
  return cleanString(val, 120)
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '')
    .replace(/[^a-z0-9.-]/g, '');
}

function cleanInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function cleanFloat(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeDeviceId(raw) {
  const s = cleanString(raw || 'default-device', 64).replace(/[^a-zA-Z0-9_-]/g, '');
  return s || 'default-device';
}

function isValidTimeRange(str) {
  return typeof str === 'string' && /^\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}$/.test(str.trim());
}

module.exports = {
  cleanString,
  cleanDomain,
  cleanInt,
  cleanFloat,
  sanitizeDeviceId,
  isValidTimeRange
};
