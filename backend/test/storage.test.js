process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.JWT_SECRET =
  process.env.JWT_SECRET || 'test-only-secret-key-for-dapurrasa-backend-tests';
process.env.DB_NAME = process.env.DB_NAME || 'dapurrasa_test';

const test = require('node:test');
const assert = require('node:assert/strict');
const { detectImageExtension } = require('../src/services/storage.service');

const JPEG_HEADER = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
const PNG_HEADER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const WEBP_HEADER = Buffer.from('RIFF\x24\x00\x00\x00WEBPVP8 ', 'binary');

test('detectImageExtension mengenali JPEG', () => {
  assert.equal(detectImageExtension(JPEG_HEADER), 'jpg');
});

test('detectImageExtension mengenali PNG', () => {
  assert.equal(detectImageExtension(PNG_HEADER), 'png');
});

test('detectImageExtension mengenali WebP', () => {
  assert.equal(detectImageExtension(WEBP_HEADER), 'webp');
});

test('detectImageExtension menolak buffer non-gambar', () => {
  assert.equal(detectImageExtension(Buffer.from('bukan gambar sama sekali')), null);
});

test('detectImageExtension menolak buffer terlalu pendek', () => {
  assert.equal(detectImageExtension(Buffer.from([0xff, 0xd8])), null);
});
