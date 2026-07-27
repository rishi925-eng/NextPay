const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  // Upsert Demo User 1
  const john = await prisma.user.upsert({
    where: { email: 'john@example.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash,
      role: 'user',
      wallet: {
        create: {
          balance: 10000.00
        }
      }
    }
  });

  // Upsert Demo User 2
  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      name: 'Alice Smith',
      email: 'alice@example.com',
      passwordHash,
      role: 'user',
      wallet: {
        create: {
          balance: 5000.00
        }
      }
    }
  });

  // Upsert Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@nextpay.com' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@nextpay.com',
      passwordHash,
      role: 'admin',
      wallet: {
        create: {
          balance: 50000.00
        }
      }
    }
  });

  console.log('Seed completed successfully!');
  console.log('Demo Users created:');
  console.log(' - john@example.com / password123');
  console.log(' - alice@example.com / password123');
  console.log(' - admin@nextpay.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
