const { z } = require('zod');
const {
  isEmail,
  isValidPhone,
  resolveIdentifier,
} = require('../utils/identifier');

const passwordSchema = z
  .string({
    error: 'Kata sandi wajib diisi.',
  })
  .min(8, 'Kata sandi minimal 8 karakter.')
  .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, {
    message: 'Kata sandi maksimal 72 byte.',
  });

const loginPasswordSchema = z
  .string({
    error: 'Kata sandi wajib diisi.',
  })
  .min(1, 'Kata sandi wajib diisi.');

function hasIdentity(data) {
  return Boolean(data.identifier || data.email || data.phone_number);
}

function validateIdentityFields(data, ctx) {
  if (data.identifier) {
    const resolved = resolveIdentifier(data.identifier);
    if (resolved.type === 'unknown') {
      ctx.addIssue({
        code: 'custom',
        path: ['identifier'],
        message: 'Masukkan email atau nomor telepon Indonesia yang valid.',
      });
    }
  }

  if (data.email && !isEmail(data.email)) {
    ctx.addIssue({
      code: 'custom',
      path: ['email'],
      message: 'Format email tidak valid.',
    });
  }

  if (data.phone_number && !isValidPhone(data.phone_number)) {
    ctx.addIssue({
      code: 'custom',
      path: ['phone_number'],
      message: 'Format nomor telepon tidak valid. Contoh: 081234567890.',
    });
  }

  if (!hasIdentity(data)) {
    ctx.addIssue({
      code: 'custom',
      path: ['identifier'],
      message: 'Email atau nomor telepon wajib diisi.',
    });
  }
}

const registerSchema = z
  .object({
    name: z
      .string({
        error: 'Nama lengkap wajib diisi.',
      })
      .trim()
      .min(2, 'Nama lengkap minimal 2 karakter.')
      .max(150, 'Nama lengkap maksimal 150 karakter.'),
    identifier: z.string().trim().max(191).optional(),
    email: z.string().trim().max(191).optional(),
    phone_number: z.string().trim().max(20).optional(),
    password: passwordSchema,
    accept_terms: z
      .boolean({
        error: 'Persetujuan syarat dan kebijakan privasi wajib diisi.',
      })
      .refine((value) => value === true, {
        message: 'Anda harus menyetujui syarat dan kebijakan privasi DapurRasa.',
      }),
    address: z.string().trim().max(1000).optional(),
    city: z.string().trim().max(100).optional(),
    postal_code: z
      .string()
      .trim()
      .regex(/^\d{4,10}$/, 'Kode pos harus berupa 4-10 digit angka.')
      .optional(),
  })
  .superRefine(validateIdentityFields);

const loginSchema = z
  .object({
    identifier: z.string().trim().max(191).optional(),
    email: z.string().trim().max(191).optional(),
    phone_number: z.string().trim().max(20).optional(),
    password: loginPasswordSchema,
  })
  .superRefine(validateIdentityFields);

const PROFILE_FIELDS = [
  'name',
  'email',
  'phone_number',
  'avatar_url',
  'address',
  'city',
  'postal_code',
];

const updateProfileSchema = z
  .object({
    name: z
      .string({
        error: 'Nama lengkap harus berupa teks.',
      })
      .trim()
      .min(2, 'Nama lengkap minimal 2 karakter.')
      .max(150, 'Nama lengkap maksimal 150 karakter.')
      .optional(),
    email: z.string().trim().max(191).nullish(),
    phone_number: z.string().trim().max(20).nullish(),
    avatar_url: z.string().trim().max(2048).nullish(),
    address: z.string().trim().max(1000).nullish(),
    city: z.string().trim().max(100).nullish(),
    postal_code: z.string().trim().max(10).nullish(),
  })
  .superRefine((data, ctx) => {
    const provided = PROFILE_FIELDS.filter((field) => data[field] !== undefined);

    if (provided.length === 0) {
      ctx.addIssue({
        code: 'custom',
        message: 'Kirim minimal satu data profil yang ingin diperbarui.',
      });
      return;
    }

    if (data.email && !isEmail(data.email)) {
      ctx.addIssue({
        code: 'custom',
        path: ['email'],
        message: 'Format email tidak valid.',
      });
    }

    if (data.phone_number && !isValidPhone(data.phone_number)) {
      ctx.addIssue({
        code: 'custom',
        path: ['phone_number'],
        message: 'Format nomor telepon tidak valid. Contoh: 081234567890.',
      });
    }

    if (data.postal_code && !/^\d{4,10}$/.test(data.postal_code)) {
      ctx.addIssue({
        code: 'custom',
        path: ['postal_code'],
        message: 'Kode pos harus berupa 4-10 digit angka.',
      });
    }

    if (data.avatar_url && !/^https?:\/\/\S+$/i.test(data.avatar_url)) {
      ctx.addIssue({
        code: 'custom',
        path: ['avatar_url'],
        message: 'URL foto harus diawali http:// atau https://.',
      });
    }
  });

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
};
