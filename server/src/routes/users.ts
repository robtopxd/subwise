import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { profileSchema } from '../schemas.js';

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.get('/me', async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      currency: user.currency,
      notifyDays: user.notifyDays,
      createdAt: user.createdAt,
    });
  } catch (err) {
    return next(err);
  }
});

usersRouter.patch('/me', async (req, res, next) => {
  try {
    const data = profileSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.auth!.userId },
      data,
    });
    return res.json({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      currency: user.currency,
      notifyDays: user.notifyDays,
    });
  } catch (err) {
    return next(err);
  }
});

usersRouter.delete('/me', async (req, res, next) => {
  try {
    const body = z.object({ confirm: z.literal('подтверждаю') }).parse(req.body);
    await prisma.user.delete({ where: { id: req.auth!.userId } });
    res.clearCookie('token');
    return res.json({ ok: true, confirmed: body.confirm });
  } catch (err) {
    return next(err);
  }
});
