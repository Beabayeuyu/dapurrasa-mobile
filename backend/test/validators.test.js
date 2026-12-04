const test = require('node:test');
const assert = require('node:assert/strict');
const { registerSchema, loginSchema, updateProfileSchema } = require('../src/validators/auth.validator');
const { productQuerySchema } = require('../src/validators/catalog.validator');

function issueFields(result) {
  return result.error.issues.map((issue) => issue.path.join('.'));
}

test('registerSchema menerima pendaftaran dengan email', () => {
  const result = registerSchema.safeParse({
    name: 'Budi Santoso',
    identifier: 'Budi@DapurRasa.id',
    password: 'rahasia123',
    accept_terms: true,
  });

  assert.equal(result.success, true);
  assert.equal(result.data.accept_terms, true);
});

test('registerSchema menerima pendaftaran dengan nomor telepon Indonesia', () => {
  const result = registerSchema.safeParse({
    name: 'Siti Aminah',
    identifier: '+62 812-3456-7890',
    password: 'rahasia123',
    accept_terms: true,
  });

  assert.equal(result.success, true);
});

test('registerSchema mewajibkan persetujuan syarat', () => {
  const result = registerSchema.safeParse({
    name: 'Budi Santoso',
    identifier: 'budi@dapurrasa.id',
    password: 'rahasia123',
  });

  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('accept_terms'));
});

test('registerSchema menolak password kurang dari 8 karakter', () => {
  const result = registerSchema.safeParse({
    name: 'Budi Santoso',
    identifier: 'budi@dapurrasa.id',
    password: 'pendek',
    accept_terms: true,
  });

  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('password'));
});

test('registerSchema menolak identifier yang bukan email atau telepon', () => {
  const result = registerSchema.safeParse({
    name: 'Budi Santoso',
    identifier: 'bukan-identitas',
    password: 'rahasia123',
    accept_terms: true,
  });

  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('identifier'));
});

test('registerSchema menolak field email eksplisit yang tidak valid', () => {
  const result = registerSchema.safeParse({
    name: 'Budi Santoso',
    email: 'budi@',
    password: 'rahasia123',
    accept_terms: true,
  });

  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('email'));
});

test('registerSchema menolak field phone_number eksplisit yang tidak valid', () => {
  const result = registerSchema.safeParse({
    name: 'Budi Santoso',
    phone_number: '12345',
    password: 'rahasia123',
    accept_terms: true,
  });

  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('phone_number'));
});

test('loginSchema mewajibkan password', () => {
  const result = loginSchema.safeParse({});
  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('password'));
});

test('loginSchema mewajibkan identifier saat password diisi', () => {
  const result = loginSchema.safeParse({ password: 'Password123!' });
  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('identifier'));
});

test('loginSchema menerima email dan password', () => {
  const result = loginSchema.safeParse({
    identifier: 'demo@dapurrasa.id',
    password: 'Password123!',
  });

  assert.equal(result.success, true);
});

test('productQuerySchema mengubah page/limit menjadi angka', () => {
  const result = productQuerySchema.safeParse({ page: '2', limit: '10' });

  assert.equal(result.success, true);
  assert.equal(result.data.page, 2);
  assert.equal(result.data.limit, 10);
  assert.equal(result.data.sort, 'popular');
});

test('productQuerySchema membatasi limit maksimal 50', () => {
  const result = productQuerySchema.safeParse({ limit: '100' });
  assert.equal(result.success, false);
});

test('productQuerySchema memvalidasi nilai sort', () => {
  const result = productQuerySchema.safeParse({ sort: 'termurah' });
  assert.equal(result.success, false);
});

test('updateProfileSchema menerima perubahan sebagian data profil', () => {
  const result = updateProfileSchema.safeParse({
    name: 'Siti Rahmawati',
    address: 'Jl. Melati Indah No. 12',
    city: 'Jakarta Selatan',
    postal_code: '12140',
  });

  assert.equal(result.success, true);
  assert.equal(result.data.name, 'Siti Rahmawati');
});

test('updateProfileSchema menolak body kosong', () => {
  const result = updateProfileSchema.safeParse({});
  assert.equal(result.success, false);
});

test('updateProfileSchema menolak email tidak valid', () => {
  const result = updateProfileSchema.safeParse({ email: 'siti@' });
  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('email'));
});

test('updateProfileSchema menolak nomor telepon tidak valid', () => {
  const result = updateProfileSchema.safeParse({ phone_number: '12345' });
  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('phone_number'));
});

test('updateProfileSchema menolak kode pos bukan angka', () => {
  const result = updateProfileSchema.safeParse({ postal_code: 'ABC' });
  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('postal_code'));
});

test('updateProfileSchema menolak URL avatar yang bukan http/https', () => {
  const result = updateProfileSchema.safeParse({ avatar_url: 'javascript:alert(1)' });
  assert.equal(result.success, false);
  assert.ok(issueFields(result).includes('avatar_url'));
});

test('updateProfileSchema mengizinkan pengosongan field opsional dengan null', () => {
  const result = updateProfileSchema.safeParse({ address: null, city: null });
  assert.equal(result.success, true);
});
