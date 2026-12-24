import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import {
  daysUntil,
  monthlyEquivalent,
  yearlyEquivalent,
  type BillingCycle,
} from '../lib/billing.js';
import { requireAuth } from '../middleware/auth.js';

export const statsRouter = Router();

statsRouter.use(requireAuth);

statsRouter.get('/kpi', async (req, res, next) => {
  try {
    const subs = await prisma.subscription.findMany({
      where: { userId: req.auth!.userId, status: 'active' },
    });

    const monthlyTotal = subs.reduce(
      (sum, s) => sum + monthlyEquivalent(s.price, s.billingCycle as BillingCycle),
      0,
    );
    const yearlyTotal = subs.reduce(
      (sum, s) => sum + yearlyEquivalent(s.price, s.billingCycle as BillingCycle),
      0,
    );
    const upcoming = subs
      .map((s) => ({ ...s, daysLeft: daysUntil(s.nextPayment) }))
      .filter((s) => s.daysLeft >= 0 && s.daysLeft <= 7)
      .sort((a, b) => a.daysLeft - b.daysLeft);

    return res.json({
      activeCount: subs.length,
      monthlyTotal: Math.round(monthlyTotal * 100) / 100,
      yearlyTotal: Math.round(yearlyTotal * 100) / 100,
      upcomingCount: upcoming.length,
      avgCheck: subs.length ? Math.round((monthlyTotal / subs.length) * 100) / 100 : 0,
    });
  } catch (err) {
    return next(err);
  }
});

statsRouter.get('/upcoming', async (req, res, next) => {
  try {
    const days = Math.min(60, Math.max(1, Number(req.query.days ?? 30)));
    const subs = await prisma.subscription.findMany({
      where: { userId: req.auth!.userId, status: 'active' },
      orderBy: { nextPayment: 'asc' },
    });

    const items = subs
      .map((s) => ({
        id: s.id,
        title: s.title,
        provider: s.provider,
        category: s.category,
        price: s.price,
        currency: s.currency,
        nextPayment: s.nextPayment,
        color: s.color,
        daysLeft: daysUntil(s.nextPayment),
      }))
      .filter((s) => s.daysLeft >= 0 && s.daysLeft <= days);

    return res.json({ items, days });
  } catch (err) {
    return next(err);
  }
});

statsRouter.get('/categories', async (req, res, next) => {
  try {
    const subs = await prisma.subscription.findMany({
      where: { userId: req.auth!.userId, status: 'active' },
    });

    const map = new Map<string, { category: string; count: number; monthly: number }>();
    for (const s of subs) {
      const monthly = monthlyEquivalent(s.price, s.billingCycle as BillingCycle);
      const prev = map.get(s.category) ?? { category: s.category, count: 0, monthly: 0 };
      prev.count += 1;
      prev.monthly += monthly;
      map.set(s.category, prev);
    }

    const items = [...map.values()]
      .map((i) => ({ ...i, monthly: Math.round(i.monthly * 100) / 100 }))
      .sort((a, b) => b.monthly - a.monthly);

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

statsRouter.get('/calendar', async (req, res, next) => {
  try {
    const year = Number(req.query.year ?? new Date().getFullYear());
    const month = Number(req.query.month ?? new Date().getMonth() + 1);
    const from = new Date(year, month - 1, 1);
    const to = new Date(year, month, 0, 23, 59, 59);

    const subs = await prisma.subscription.findMany({
      where: {
        userId: req.auth!.userId,
        status: { in: ['active', 'paused'] },
        nextPayment: { gte: from, lte: to },
      },
      orderBy: { nextPayment: 'asc' },
    });

    const payments = await prisma.payment.findMany({
      where: {
        paidAt: { gte: from, lte: to },
        subscription: { userId: req.auth!.userId },
      },
      include: {
        subscription: { select: { id: true, title: true, color: true } },
      },
      orderBy: { paidAt: 'asc' },
    });

    return res.json({
      year,
      month,
      due: subs.map((s) => ({
        id: s.id,
        title: s.title,
        price: s.price,
        currency: s.currency,
        date: s.nextPayment,
        color: s.color,
        type: 'due' as const,
      })),
      paid: payments.map((p) => ({
        id: p.id,
        title: p.subscription.title,
        price: p.amount,
        currency: p.currency,
        date: p.paidAt,
        color: p.subscription.color,
        type: 'paid' as const,
      })),
    });
  } catch (err) {
    return next(err);
  }
});
