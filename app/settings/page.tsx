import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppLayout } from "@/components/layout/app-layout";
import { SettingsContent } from "@/components/settings/settings-content";

export const metadata: Metadata = {
  title: "Paramètres - Kanban",
};

export default async function SettingsPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <AppLayout user={session.user}>
      <SettingsContent user={session.user} />
    </AppLayout>
  );
}
