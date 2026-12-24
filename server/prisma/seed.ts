import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('demo1234', 10);

  const user = await prisma.user.upsert({
    where: { username: 'demo' },
    update: {},
    create: {
      username: 'demo',
      passwordHash,
      displayName: 'Demo User',
      currency: 'RUB',
      notifyDays: 3,
    },
  });

  await prisma.payment.deleteMany({
    where: { subscription: { userId: user.id } },
  });
  await prisma.subscription.deleteMany({ where: { userId: user.id } });

  const now = new Date();
  const inDays = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + n);
    d.setHours(12, 0, 0, 0);
    return d;
  };

  await prisma.subscription.createMany({
    data: [
      {
        userId: user.id,
        title: 'Netflix Premium',
        provider: 'Netflix',
        category: 'streaming',
        price: 999,
        billingCycle: 'monthly',
        nextPayment: inDays(2),
        color: '#E50914',
        url: 'https://netflix.com',
      },
      {
        userId: user.id,
        title: 'Spotify Family',
        provider: 'Spotify',
        category: 'music',
        price: 299,
        billingCycle: 'monthly',
        nextPayment: inDays(5),
        color: '#1DB954',
      },
      {
        userId: user.id,
        title: 'ChatGPT Plus',
        provider: 'OpenAI',
        category: 'software',
        price: 20,
        currency: 'USD',
        billingCycle: 'monthly',
        nextPayment: inDays(11),
        color: '#10A37F',
      },
      {
        userId: user.id,
        title: 'iCloud+',
        provider: 'Apple',
        category: 'cloud',
        price: 149,
        billingCycle: 'monthly',
        nextPayment: inDays(18),
        color: '#0071E3',
      },
      {
        userId: user.id,
        title: 'Xbox Game Pass',
        provider: 'Microsoft',
        category: 'gaming',
        price: 1099,
        billingCycle: 'monthly',
        nextPayment: inDays(24),
        color: '#107C10',
      },
      {
        userId: user.id,
        title: 'Coursera Plus',
        provider: 'Coursera',
        category: 'education',
        price: 399,
        currency: 'USD',
        billingCycle: 'yearly',
        nextPayment: inDays(40),
        color: '#0056D2',
        status: 'paused',
      },
    ],
  });

  console.log('Seeded demo / demo1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
