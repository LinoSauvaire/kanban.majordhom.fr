import { config } from 'dotenv';
config(); // Charger .env

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';

async function main() {
  console.log('🌱 Initialisation via lib/prisma...');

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

    console.log('\n🔍 Vérification...');
    const all = await prisma.allowedEmail.findMany();
    console.log(`Total: ${all.length} domaine(s)`);
    all.forEach(d => console.log(`  - ${d.email} / ${d.domain}`));

  } catch (error) {
    console.error('❌ Erreur:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
