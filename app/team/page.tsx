import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppLayout } from "@/components/layout/app-layout";
import { TeamContent } from "@/components/team/team-content";

export const metadata: Metadata = {
  title: "Équipe - Kanban",
};

export default async function TeamPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/signin");
  }

  // Récupérer tous les utilisateurs
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      createdAt: true,
      _count: {
        select: {
          projectMemberships: true,
          assignedTasks: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return (
    <AppLayout user={session.user}>
      <TeamContent users={users} currentUserId={session.user.id} />
    </AppLayout>
  );
}
