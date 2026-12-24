import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { addBillingCycle, daysUntil, monthlyEquivalent, type BillingCycle } from '../lib/billing.js';
import { requireAuth } from '../middleware/auth.js';
import { paymentSchema, subscriptionSchema } from '../schemas.js';

export const subscriptionsRouter = Router();

subscriptionsRouter.use(requireAuth);

function serialize(sub: {
  id: string;
  title: string;
  provider: string;
  category: string;
  price: number;
  currency: string;
  billingCycle: string;
  nextPayment: Date;
  status: string;
  notes: string;
  url: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...sub,
    daysLeft: daysUntil(sub.nextPayment),
    monthlyCost: monthlyEquivalent(sub.price, sub.billingCycle as BillingCycle),
  };
}

subscriptionsRouter.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search ?? '').trim();
    const category = String(req.query.category ?? '').trim();
    const status = String(req.query.status ?? 'active');
    const sort = String(req.query.sort ?? 'nextPayment_asc');
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 10)));

    const where = {
      userId: req.auth!.userId,
      ...(status !== 'all' ? { status } : {}),
      ...(category ? { category } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' as const } },
              { provider: { contains: search, mode: 'insensitive' as const } },
              { notes: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const orderBy =
      sort === 'price_desc'
        ? { price: 'desc' as const }
        : sort === 'price_asc'
          ? { price: 'asc' as const }
          : sort === 'title_asc'
            ? { title: 'asc' as const }
            : sort === 'nextPayment_desc'
              ? { nextPayment: 'desc' as const }
              : { nextPayment: 'asc' as const };

    const [total, items] = await Promise.all([
      prisma.subscription.count({ where }),
      prisma.subscription.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return res.json({
      items: items.map(serialize),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return next(err);
  }
});

subscriptionsRouter.post('/', async (req, res, next) => {
  try {
    const data = subscriptionSchema.parse(req.body);
    const created = await prisma.subscription.create({
      data: {
        ...data,
        nextPayment: new Date(data.nextPayment),
        userId: req.auth!.userId,
      },
    });
    return res.status(201).json(serialize(created));
  } catch (err) {
    return next(err);
  }
});

subscriptionsRouter.get('/:id', async (req, res, next) => {
  try {
    const sub = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.auth!.userId },
      include: {
        payments: { orderBy: { paidAt: 'desc' }, take: 20 },
      },
    });
    if (!sub) return res.status(404).json({ error: 'Subscription not found' });
    const { payments, ...rest } = sub;
    return res.json({ ...serialize(rest), payments });
  } catch (err) {
    return next(err);
  }
});

subscriptionsRouter.patch('/:id', async (req, res, next) => {
  try {
    const existing = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.auth!.userId },
    });
    if (!existing) return res.status(404).json({ error: 'Subscription not found' });

    const data = subscriptionSchema.partial().parse(req.body);
    const updated = await prisma.subscription.update({
      where: { id: existing.id },
      data: {
        ...data,
        ...(data.nextPayment ? { nextPayment: new Date(data.nextPayment) } : {}),
      },
    });
    return res.json(serialize(updated));
  } catch (err) {
    return next(err);
  }
});

subscriptionsRouter.delete('/:id', async (req, res, next) => {
  try {
    const existing = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.auth!.userId },
    });
    if (!existing) return res.status(404).json({ error: 'Subscription not found' });
    await prisma.subscription.delete({ where: { id: existing.id } });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

subscriptionsRouter.post('/:id/payments', async (req, res, next) => {
  try {
    const existing = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.auth!.userId },
    });
    if (!existing) return res.status(404).json({ error: 'Subscription not found' });

    const data = paymentSchema.parse(req.body);
    const paidAt = data.paidAt ? new Date(data.paidAt) : new Date();
    const payment = await prisma.payment.create({
      data: {
        subscriptionId: existing.id,
        amount: data.amount ?? existing.price,
        currency: existing.currency,
        paidAt,
        note: data.note ?? '',
      },
    });

    let nextPayment = existing.nextPayment;
    if (data.advanceNext !== false) {
      nextPayment = addBillingCycle(existing.nextPayment, existing.billingCycle as BillingCycle);
      await prisma.subscription.update({
        where: { id: existing.id },
        data: { nextPayment },
      });
    }

    return res.status(201).json({ payment, nextPayment });
  } catch (err) {
    return next(err);
  }
});
