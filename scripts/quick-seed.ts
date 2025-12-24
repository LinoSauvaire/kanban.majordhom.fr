import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL || '';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Initialisation rapide...');

  try {
    // Créer un admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
      where: { email: 'admin@tremplin.dev' },
      update: {},
      create: {
        email: 'admin@tremplin.dev',
        passwordHash: adminPassword,
        name: 'Admin',
        role: 'ADMIN',
      },
    });
    console.log('✅ Admin:', admin.email);

    // Ajouter le domaine autorisé
    const allowed = await prisma.allowedEmail.upsert({
      where: { email: '@tremplin.dev' },
      update: { isActive: true },
      create: {
        email: '@tremplin.dev',
        domain: '@tremplin.dev',
        addedBy: admin.id,
        isActive: true,
      },
    });
    console.log('✅ Domaine autorisé:', allowed.domain);

  } catch (error) {
    console.error('❌ Erreur:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();
