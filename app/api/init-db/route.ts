import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';
import { NextResponse } from 'next/server';

export async function GET() {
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

    // Vérifier tous les domaines
    const allDomains = await prisma.allowedEmail.findMany();

    return NextResponse.json({
      success: true,
      admin: { email: admin.email, role: admin.role },
      allowedDomain: { email: allowed.email, domain: allowed.domain },
      allDomains: allDomains.map(d => ({ email: d.email, domain: d.domain, isActive: d.isActive })),
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}
