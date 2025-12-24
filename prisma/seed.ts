import bcrypt from 'bcrypt';
import { prisma } from '@/lib/prisma';


async function main() {
  console.log('🌱 Seeding database...');

  // Créer un admin par défaut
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

  console.log('✅ Admin créé:', admin.email);

  // Ajouter le domaine autorisé par défaut
  await prisma.allowedEmail.upsert({
    where: { email: '@tremplin.dev' },
    update: {},
    create: {
      email: '@tremplin.dev',
      domain: '@tremplin.dev',
      addedBy: admin.id,
    },
  });

  console.log('✅ Domaine autorisé ajouté: @tremplin.dev');

  // Créer des statuts par défaut
  const statuses = [
    { name: 'À faire', color: '#94a3b8', position: 0 },
    { name: 'En cours', color: '#3b82f6', position: 1 },
    { name: 'En review', color: '#f59e0b', position: 2 },
    { name: 'Bloqué', color: '#ef4444', position: 3 },
    { name: 'Terminé', color: '#22c55e', position: 4 },
  ];
  console.log('✅ Statuts créés');

  // Créer des priorités par défaut
  const priorities = [
    { name: 'Urgent', color: '#ef4444', level: 1, icon: '🔥' },
    { name: 'Haute', color: '#f59e0b', level: 2, icon: '⬆️' },
    { name: 'Moyenne', color: '#3b82f6', level: 3, icon: '➡️' },
    { name: 'Basse', color: '#94a3b8', level: 4, icon: '⬇️' },
  ];


  console.log('✅ Priorités créées');

  console.log('🎉 Seeding terminé!');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
