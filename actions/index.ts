"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import bcrypt from "bcrypt";
import { slugify, generateUniqueSlug } from "@/lib/utils";

// ========================================
// SCHÉMAS DE VALIDATION
// ========================================

const signUpSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  confirmPassword: z.string(),
  name: z.string().min(1, "Le nom est requis"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.enum(["ADMIN", "MEMBER", "READER"]).default("MEMBER"),
});

const createProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
});

const createTaskSchema = z.object({
  projectId: z.string(),
  title: z.string().min(1),
  description: z.string().optional(),
  statusId: z.string(),
  priorityId: z.string().optional(),
  assigneeIds: z.array(z.string()).optional(),
  dueDate: z.string().optional(),
});

const updateTaskSchema = z.object({
  id: z.string(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  statusId: z.string().optional(),
  priorityId: z.string().optional(),
  dueDate: z.string().optional(),
  position: z.number().optional(),
});

const createStatusSchema = z.object({
  projectId: z.string(),
  name: z.string().min(1),
  color: z.string(),
});

const createPrioritySchema = z.object({
  projectId: z.string(),
  name: z.string().min(1),
  color: z.string(),
  level: z.number().int().positive(),
  icon: z.string().optional(),
});

// ========================================
// ACTIONS UTILISATEURS
// ========================================

export async function signUpUser(formData: FormData) {
  const validated = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    name: formData.get("name"),
  });

  if (!validated.success) {
    const errors = validated.error.flatten().fieldErrors;
    return { 
      error: Object.values(errors).flat()[0] || "Données invalides" 
    };
  }

  const { email, password, name } = validated.data;

  // Vérifier si l'utilisateur existe déjà
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return { error: "Un compte existe déjà avec cet email" };
  }

  // Vérifier si l'email est autorisé
  const domain = email.split('@')[1]; // tremplin.dev (sans @)
  const defaultDomain = process.env.DEFAULT_ALLOWED_DOMAIN?.replace('@', '') || "tremplin.dev";
  
  const allowedDomain = await prisma.allowedEmail.findFirst({
    where: {
      OR: [
        { email: email },
        { domain: domain },
        { domain: `@${domain}` },
        { domain: defaultDomain },
        { domain: `@${defaultDomain}` },
      ],
      isActive: true,
    },
  });

  if (!allowedDomain) {
    return { 
      error: `Adresse email non autorisée. Seules les adresses @${defaultDomain} peuvent s'inscrire. Contactez un administrateur pour obtenir l'accès.` 
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role: "MEMBER",
      },
    });

    return { success: true, user: { id: user.id, email: user.email } };
  } catch (error) {
    return { error: "Erreur lors de la création du compte" };
  }
}

export async function createUser(formData: FormData) {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN") {
    return { error: "Non autorisé" };
  }

  const validated = createUserSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    name: formData.get("name"),
    role: formData.get("role"),
  });

  if (!validated.success) {
    return { error: "Données invalides" };
  }

  const { email, password, name, role } = validated.data;

  // Vérifier si l'email est autorisé
  const domain = email.split('@')[1]; // tremplin.dev (sans @)
  const defaultDomain = process.env.DEFAULT_ALLOWED_DOMAIN
  
  const allowedDomain = await prisma.allowedEmail.findFirst({
    where: {
      OR: [
        { email: email },
        { domain: domain },
        { domain: `@${domain}` },
        { domain: defaultDomain },
        { domain: `@${defaultDomain}` },
      ],
      isActive: true,
    },
  });

  if (!allowedDomain) {
    return { 
      error: `Email non autorisé. Seules les adresses @${defaultDomain} sont acceptées.` 
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role,
      },
    });

    revalidatePath("/admin/users");
    return { success: true, user };
  } catch (error) {
    return { error: "Erreur lors de la création de l'utilisateur" };
  }
}

export async function updateUserRole(userId: string, role: "ADMIN" | "MEMBER" | "READER") {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN") {
    return { error: "Non autorisé" };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    return { error: "Erreur lors de la mise à jour" };
  }
}

// ========================================
// ACTIONS PROJETS
// ========================================

export async function createProject(formData: FormData) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  const validated = createProjectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    color: formData.get("color"),
    icon: formData.get("icon"),
  });

  if (!validated.success) {
    return { error: "Données invalides" };
  }

  try {
    // Générer un slug unique
    const baseSlug = slugify(validated.data.name);
    const existingProjects = await prisma.project.findMany({
      where: {
        slug: {
          startsWith: baseSlug,
        },
      },
      select: { slug: true },
    });
    const existingSlugs = existingProjects.map((p: any) => p.slug);
    const uniqueSlug = generateUniqueSlug(validated.data.name, existingSlugs);

    const project = await prisma.project.create({
      data: {
        ...validated.data,
        slug: uniqueSlug,
        members: {
          create: {
            userId: session.user.id,
            role: "ADMIN",
          },
        },
      },
    });

    // Créer les statuts par défaut
    const defaultStatuses = [
      { name: 'À faire', color: '#94a3b8', position: 0 },
      { name: 'En cours', color: '#3b82f6', position: 1 },
      { name: 'Terminé', color: '#22c55e', position: 2 },
    ];

    await prisma.status.createMany({
      data: defaultStatuses.map(status => ({
        ...status,
        projectId: project.id,
        isDefault: status.name === 'À faire',
      })),
    });

    revalidatePath("/dashboard");
    return { success: true, project };
  } catch (error) {
    return { error: "Erreur lors de la création du projet" };
  }
}

export async function updateProject(projectId: string, data: any) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  // Vérifier que l'utilisateur est admin du projet
  const member = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId: session.user.id,
      role: "ADMIN",
    },
  });

  if (!member) {
    return { error: "Non autorisé" };
  }

  try {
    await prisma.project.update({
      where: { id: projectId },
      data,
    });

    revalidatePath(`/project/${projectId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erreur lors de la mise à jour" };
  }
}

export async function deleteProject(projectId: string) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  // Vérifier que l'utilisateur est admin du projet
  const member = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId: session.user.id,
      role: "ADMIN",
    },
  });

  if (!member) {
    return { error: "Non autorisé" };
  }

  try {
    await prisma.project.update({
      where: { id: projectId },
      data: { isActive: false },
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    return { error: "Erreur lors de la suppression" };
  }
}

// ========================================
// ACTIONS TÂCHES
// ========================================

export async function createTask(formData: FormData) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  const validated = createTaskSchema.safeParse({
    projectId: formData.get("projectId"),
    title: formData.get("title"),
    description: formData.get("description"),
    statusId: formData.get("statusId"),
    priorityId: formData.get("priorityId") || undefined,
    assigneeIds: formData.getAll("assigneeIds"),
    dueDate: formData.get("dueDate") || undefined,
  });

  if (!validated.success) {
    return { error: "Données invalides" };
  }

  const { projectId, title, description, statusId, priorityId, assigneeIds, dueDate } = validated.data;

  // Vérifier l'accès au projet
  const member = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId: session.user.id,
    },
  });

  if (!member || member.role === "READER") {
    return { error: "Non autorisé" };
  }

  try {
    // Obtenir la dernière position
    const lastTask = await prisma.task.findFirst({
      where: { projectId, statusId },
      orderBy: { position: 'desc' },
    });

    const position = (lastTask?.position || 0) + 1;

    const task = await prisma.task.create({
      data: {
        projectId,
        title,
        description,
        statusId,
        priorityId,
        position,
        dueDate: dueDate ? new Date(dueDate) : null,
        createdById: session.user.id,
        assignees: assigneeIds ? {
          create: assigneeIds.map(userId => ({ userId })),
        } : undefined,
      },
    });

    // Créer l'historique
    await prisma.taskHistory.create({
      data: {
        taskId: task.id,
        version: 1,
        snapshot: task,
        changedBy: session.user.id,
        changeType: "created",
      },
    });

    // Log d'activité
    await prisma.activityLog.create({
      data: {
        projectId,
        taskId: task.id,
        userId: session.user.id,
        action: "task.created",
        entityType: "task",
        entityId: task.id,
        metadata: { title },
      },
    });

    // Notifications pour les assignés
    if (assigneeIds) {
      await prisma.notification.createMany({
        data: assigneeIds
          .filter(id => id !== session.user.id)
          .map(userId => ({
            userId,
            type: "task.assigned",
            title: "Nouvelle tâche assignée",
            message: `Vous avez été assigné à: ${title}`,
            link: `/project/${projectId}`,
          })),
      });
    }

    revalidatePath(`/project/${projectId}`);
    return { success: true, task };
  } catch (error) {
    console.error(error);
    return { error: "Erreur lors de la création de la tâche" };
  }
}

export async function updateTask(data: z.infer<typeof updateTaskSchema>) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  const validated = updateTaskSchema.safeParse(data);

  if (!validated.success) {
    return { error: "Données invalides" };
  }

  const { id, ...updateData } = validated.data;

  try {
    const task = await prisma.task.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!task) {
      return { error: "Tâche non trouvée" };
    }

    // Vérifier l'accès
    const member = await prisma.projectMember.findFirst({
      where: {
        projectId: task.projectId,
        userId: session.user.id,
      },
    });

    if (!member || member.role === "READER") {
      return { error: "Non autorisé" };
    }

    // Récupérer la dernière version
    const lastHistory = await prisma.taskHistory.findFirst({
      where: { taskId: id },
      orderBy: { version: 'desc' },
    });

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        ...updateData,
        dueDate: updateData.dueDate ? new Date(updateData.dueDate) : undefined,
      },
    });

    // Créer l'historique
    await prisma.taskHistory.create({
      data: {
        taskId: id,
        version: (lastHistory?.version || 0) + 1,
        snapshot: updatedTask,
        changedBy: session.user.id,
        changeType: "updated",
        changes: updateData,
      },
    });

    // Log d'activité
    await prisma.activityLog.create({
      data: {
        projectId: task.projectId,
        taskId: id,
        userId: session.user.id,
        action: "task.updated",
        entityType: "task",
        entityId: id,
        metadata: updateData,
      },
    });

    revalidatePath(`/project/${task.projectId}`);
    return { success: true, task: updatedTask };
  } catch (error) {
    console.error(error);
    return { error: "Erreur lors de la mise à jour" };
  }
}

export async function deleteTask(taskId: string) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  try {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return { error: "Tâche non trouvée" };
    }

    // Vérifier l'accès
    const member = await prisma.projectMember.findFirst({
      where: {
        projectId: task.projectId,
        userId: session.user.id,
      },
    });

    if (!member || member.role === "READER") {
      return { error: "Non autorisé" };
    }

    await prisma.task.delete({
      where: { id: taskId },
    });

    revalidatePath(`/project/${task.projectId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erreur lors de la suppression" };
  }
}

// ========================================
// ACTIONS ASSIGNATIONS
// ========================================

export async function assignTask(taskId: string, userId: string) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  try {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return { error: "Tâche non trouvée" };
    }

    await prisma.taskAssignee.create({
      data: {
        taskId,
        userId,
      },
    });

    // Notification
    if (userId !== session.user.id) {
      await prisma.notification.create({
        data: {
          userId,
          type: "task.assigned",
          title: "Nouvelle assignation",
          message: `Vous avez été assigné à: ${task.title}`,
          link: `/project/${task.projectId}`,
        },
      });
    }

    revalidatePath(`/project/${task.projectId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erreur lors de l'assignation" };
  }
}

export async function unassignTask(taskId: string, userId: string) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  try {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return { error: "Tâche non trouvée" };
    }

    await prisma.taskAssignee.delete({
      where: {
        taskId_userId: {
          taskId,
          userId,
        },
      },
    });

    revalidatePath(`/project/${task.projectId}`);
    return { success: true };
  } catch (error) {
    return { error: "Erreur lors de la désassignation" };
  }
}

// ========================================
// ACTIONS COMMENTAIRES
// ========================================

export async function createComment(taskId: string, content: string) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  try {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      return { error: "Tâche non trouvée" };
    }

    // Extraire les mentions @user
    const mentionRegex = /@(\w+)/g;
    const mentions = Array.from(content.matchAll(mentionRegex), m => m[1]);

    const comment = await prisma.comment.create({
      data: {
        taskId,
        userId: session.user.id,
        content,
        mentions,
      },
    });

    // Notifications pour les mentions
    if (mentions.length > 0) {
      const users = await prisma.user.findMany({
        where: {
          email: {
            in: mentions.map(m => `${m}@tremplin.dev`),
          },
        },
      });

      await prisma.notification.createMany({
        data: users
          .filter((u: any) => u.id !== session.user.id)
          .map((user: any) => ({
            userId: user.id,
            type: "task.mentioned",
            title: "Vous avez été mentionné",
            message: `Dans: ${task.title}`,
            link: `/project/${task.projectId}`,
          })),
      });
    }

    revalidatePath(`/project/${task.projectId}`);
    return { success: true, comment };
  } catch (error) {
    return { error: "Erreur lors de la création du commentaire" };
  }
}

// ========================================
// ACTIONS STATUTS & PRIORITÉS
// ========================================

export async function createStatus(data: z.infer<typeof createStatusSchema>) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  const validated = createStatusSchema.safeParse(data);

  if (!validated.success) {
    return { error: "Données invalides" };
  }

  const { projectId, name, color } = validated.data;

  // Vérifier l'accès admin
  const member = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId: session.user.id,
      role: "ADMIN",
    },
  });

  if (!member) {
    return { error: "Non autorisé" };
  }

  try {
    // Obtenir la dernière position
    const lastStatus = await prisma.status.findFirst({
      where: { projectId },
      orderBy: { position: 'desc' },
    });

    const position = (lastStatus?.position || 0) + 1;

    const status = await prisma.status.create({
      data: {
        projectId,
        name,
        color,
        position,
      },
    });

    revalidatePath(`/project/${projectId}`);
    return { success: true, status };
  } catch (error) {
    return { error: "Erreur lors de la création du statut" };
  }
}

export async function createPriority(data: z.infer<typeof createPrioritySchema>) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  const validated = createPrioritySchema.safeParse(data);

  if (!validated.success) {
    return { error: "Données invalides" };
  }

  const { projectId, name, color, level, icon } = validated.data;

  // Vérifier l'accès admin
  const member = await prisma.projectMember.findFirst({
    where: {
      projectId,
      userId: session.user.id,
      role: "ADMIN",
    },
  });

  if (!member) {
    return { error: "Non autorisé" };
  }

  try {
    const priority = await prisma.priority.create({
      data: {
        projectId,
        name,
        color,
        level,
        icon,
      },
    });

    revalidatePath(`/project/${projectId}`);
    return { success: true, priority };
  } catch (error) {
    return { error: "Erreur lors de la création de la priorité" };
  }
}

// ========================================
// ACTIONS NOTIFICATIONS
// ========================================

export async function markNotificationAsRead(notificationId: string) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  try {
    await prisma.notification.update({
      where: { 
        id: notificationId,
        userId: session.user.id,
      },
      data: { isRead: true },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Erreur" };
  }
}

export async function markAllNotificationsAsRead() {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  try {
    await prisma.notification.updateMany({
      where: { 
        userId: session.user.id,
        isRead: false,
      },
      data: { isRead: true },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: "Erreur" };
  }
}

// ========================================
// ACTIONS MEMBRES PROJET
// ========================================

export async function addProjectMember(formData: FormData) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  const projectId = formData.get("projectId") as string;
  const userId = formData.get("userId") as string;
  const role = (formData.get("role") as "OWNER" | "ADMIN" | "MEMBER" | "READER") || "MEMBER";

  try {
    // Vérifier que le projet existe
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return { error: "Projet introuvable" };
    }

    // Vérifier que l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { error: "Utilisateur introuvable" };
    }

    // Vérifier si déjà membre
    const existingMember = await prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });

    if (existingMember) {
      return { error: "Déjà membre du projet" };
    }

    // Ajouter le membre
    await prisma.projectMember.create({
      data: {
        userId,
        projectId,
        role,
      },
    });

    revalidatePath(`/projects/${project.slug}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erreur lors de l'ajout du membre" };
  }
}

export async function removeProjectMember(formData: FormData) {
  const session = await auth();
  
  if (!session) {
    return { error: "Non connecté" };
  }

  const projectId = formData.get("projectId") as string;
  const userId = formData.get("userId") as string;

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        members: true,
      },
    });

    if (!project) {
      return { error: "Projet introuvable" };
    }

    // Empêcher de retirer le dernier owner
    const owners = project.members.filter(m => m.role === "OWNER");
    const memberToRemove = project.members.find(m => m.userId === userId);

    if (memberToRemove?.role === "OWNER" && owners.length === 1) {
      return { error: "Impossible de retirer le dernier propriétaire" };
    }

    await prisma.projectMember.delete({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });

    revalidatePath(`/projects/${project.slug}`);
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Erreur lors du retrait du membre" };
  }
}

