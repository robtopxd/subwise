import { z } from 'zod';

export const registerSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers and underscore'),
  password: z.string().min(6).max(72),
  displayName: z.string().min(1).max(64),
});

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const profileSchema = z.object({
  displayName: z.string().min(1).max(64).optional(),
  currency: z.enum(['RUB', 'USD', 'EUR']).optional(),
  notifyDays: z.number().int().min(0).max(30).optional(),
});

export const subscriptionSchema = z.object({
  title: z.string().min(1).max(80),
  provider: z.string().min(1).max(80),
  category: z.enum([
    'streaming',
    'music',
    'software',
    'cloud',
    'gaming',
    'education',
    'fitness',
    'other',
  ]),
  price: z.number().positive().max(1_000_000),
  currency: z.enum(['RUB', 'USD', 'EUR']).default('RUB'),
  billingCycle: z.enum(['weekly', 'monthly', 'yearly']).default('monthly'),
  nextPayment: z.string().datetime({ offset: true }).or(z.string().min(8)),
  status: z.enum(['active', 'paused', 'cancelled']).default('active'),
  notes: z.string().max(1000).optional().default(''),
  url: z.string().url().or(z.literal('')).optional().default(''),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default('#0D9488'),
});

export const paymentSchema = z.object({
  amount: z.number().positive().optional(),
  paidAt: z.string().datetime({ offset: true }).or(z.string().min(8)).optional(),
  note: z.string().max(300).optional().default(''),
  advanceNext: z.boolean().optional().default(true),
});
