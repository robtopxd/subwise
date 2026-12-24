import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { loginSchema, registerSchema } from '../schemas.js';

export const authRouter = Router();

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

authRouter.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { username: data.username } });
    if (existing) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        username: data.username,
        passwordHash,
        displayName: data.displayName,
      },
    });

    const token = signToken({ userId: user.id, username: user.username });
    res.cookie('token', token, cookieOptions);
    return res.status(201).json({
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

authRouter.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { username: data.username } });
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken({ userId: user.id, username: user.username });
    res.cookie('token', token, cookieOptions);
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

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } });
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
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
