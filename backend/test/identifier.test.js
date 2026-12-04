const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isEmail,
  normalizeEmail,
  normalizePhone,
  isValidPhone,
  resolveIdentifier,
} = require('../src/utils/identifier');

test('normalizeEmail merapikan huruf besar dan spasi', () => {
  assert.equal(normalizeEmail('  User@DapurRasa.ID '), 'user@dapurrasa.id');
});

test('isEmail memvalidasi format email', () => {
  assert.equal(isEmail('user@dapurrasa.id'), true);
  assert.equal(isEmail('user@'), false);
  assert.equal(isEmail('081234567890'), false);
});

test('normalizePhone mendukung format Indonesia', () => {
  assert.equal(normalizePhone('0812-3456-7890'), '081234567890');
  assert.equal(normalizePhone('+62 812 3456 7890'), '081234567890');
  assert.equal(normalizePhone('6281234567890'), '081234567890');
  assert.equal(normalizePhone('81234567890'), '081234567890');
  assert.equal(normalizePhone('006281234567890'), '081234567890');
});

test('isValidPhone menolak nomor terlalu pendek atau bukan angka', () => {
  assert.equal(isValidPhone('081234567890'), true);
  assert.equal(isValidPhone('12345'), false);
  assert.equal(isValidPhone('abcdefghij'), false);
});

test('resolveIdentifier membedakan email dan nomor telepon', () => {
  assert.deepEqual(resolveIdentifier('Demo@DapurRasa.id'), {
    type: 'email',
    email: 'demo@dapurrasa.id',
  });
  assert.deepEqual(resolveIdentifier('+62 812-3456-7890'), {
    type: 'phone',
    phone_number: '081234567890',
  });
  assert.deepEqual(resolveIdentifier('bukan-identitas'), { type: 'unknown' });
  assert.deepEqual(resolveIdentifier(''), { type: 'unknown' });
});
