import { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppLayout } from "@/components/layout/app-layout";
import { ProjectContent } from "@/components/project/project-content";

interface ProjectPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { slug: id },
    select: { name: true },
  });

  return {
    title: project ? `${project.name} - Kanban` : "Projet - Kanban",
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const session = await auth();
  if (!session) {
    redirect("/auth/signin");
  }

  const { id } = await params;

  // Mode intranet: tout le monde peut voir tous les projets
  const project = await prisma.project.findFirst({
    where: {
      slug: id,
    },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
        },
      },
      statuses: {
        orderBy: {
          position: 'asc',
        },
      },
      priorities: {
        orderBy: {
          level: 'asc',
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  // Récupérer le rôle de l'utilisateur dans le projet
  const member = project.members.find((m: any) => m.userId === session.user.id);
  const userRole = member?.role || 'READER';

  // Récupérer les tâches
  const tasks = await prisma.task.findMany({
    where: {
      projectId: project.id,
    },
    include: {
      assignees: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
        },
      },
      status: true,
      priority: true,
      _count: {
        select: {
          comments: true,
          images: true,
        },
      },
    },
    orderBy: {
      position: 'asc',
    },
  });

  // Récupérer tous les utilisateurs sauf ceux déjà membres
  const memberIds = project.members.map((m: any) => m.userId);
  const availableUsers = await prisma.user.findMany({
    where: {
      id: {
        notIn: memberIds,
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  return (
    <AppLayout user={session.user}>
      <ProjectContent
        project={project}
        tasks={tasks}
        userRole={userRole}
        userId={session.user.id}
        availableUsers={availableUsers}
      />
    </AppLayout>
  );
}
