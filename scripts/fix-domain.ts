import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const connectionString = process.env.DATABASE_URL || '';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🔍 Vérification des domaines autorisés...');

  // Lister tous les domaines autorisés
  const allowedEmails = await prisma.allowedEmail.findMany();
  console.log(`📋 ${allowedEmails.length} entrée(s) trouvée(s):`);
  allowedEmails.forEach(e => {
    console.log(`  - email: "${e.email}", domain: "${e.domain}", isActive: ${e.isActive}`);
  });

  // Vérifier s'il existe déjà une entrée pour @tremplin.dev
  const existing = await prisma.allowedEmail.findFirst({
    where: {
      OR: [
        { email: '@tremplin.dev' },
        { domain: '@tremplin.dev' },
        { domain: 'tremplin.dev' },
      ]
    }
  });

  if (existing) {
    console.log('✅ Domaine @tremplin.dev existe déjà');
    console.log(`   ID: ${existing.id}, email: "${existing.email}", domain: "${existing.domain}"`);
  } else {
    console.log('❌ Aucune entrée pour @tremplin.dev trouvée');
    
    // Créer un admin si nécessaire
    let admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    
    if (!admin) {
      console.log('⚠️  Aucun admin trouvé, création impossible');
      console.log('💡 Exécutez d\'abord: npm run seed');
      return;
    }

    console.log('➕ Ajout du domaine @tremplin.dev...');
    const newEntry = await prisma.allowedEmail.create({
      data: {
        email: '@tremplin.dev',
        domain: '@tremplin.dev',
        addedBy: admin.id,
        isActive: true,
      }
    });
    console.log('✅ Domaine ajouté:', newEntry);
  }

  // Test de la requête OR
  console.log('\n🧪 Test de la requête de validation...');
  const testEmail = 'lino@tremplin.dev';
  const domain = testEmail.split('@')[1]; // "tremplin.dev"
  
  console.log(`   Email: ${testEmail}`);
  console.log(`   Domain extrait: "${domain}"`);
  
  const result = await prisma.allowedEmail.findFirst({
    where: {
      OR: [
        { email: testEmail },
        { domain: domain },
        { domain: `@${domain}` },
        { domain: 'tremplin.dev' },
        { domain: '@tremplin.dev' },
      ],
      isActive: true,
    },
  });

  if (result) {
    console.log('✅ Validation réussie! Domaine trouvé:');
    console.log(`   email: "${result.email}", domain: "${result.domain}"`);
  } else {
    console.log('❌ Validation échouée - aucun domaine correspondant');
  }

  await pool.end();
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
