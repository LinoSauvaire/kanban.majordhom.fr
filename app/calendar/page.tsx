import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppLayout } from "@/components/layout/app-layout";
import { CalendarContent } from "@/components/calendar/calendar-content";

export const metadata: Metadata = {
  title: "Calendrier - Kanban",
};

export default async function CalendarPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <AppLayout user={session.user}>
      <CalendarContent userId={session.user.id} />
    </AppLayout>
  );
}
