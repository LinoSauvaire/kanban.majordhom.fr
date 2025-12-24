import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppLayout } from "@/components/layout/app-layout";
import { SearchContent } from "@/components/search/search-content";

export const metadata: Metadata = {
  title: "Recherche - Kanban",
};

export default async function SearchPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <AppLayout user={session.user}>
      <SearchContent userId={session.user.id} />
    </AppLayout>
  );
}
