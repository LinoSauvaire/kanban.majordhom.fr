import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppLayout } from "@/components/layout/app-layout";
import { NotificationsContent } from "@/components/notifications/notifications-content";

export const metadata: Metadata = {
  title: "Notifications - Kanban",
};

export default async function NotificationsPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/signin");
  }

  const notifications = await prisma.notification.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 50,
  });

  return (
    <AppLayout user={session.user}>
      <NotificationsContent notifications={notifications} />
    </AppLayout>
  );
}
