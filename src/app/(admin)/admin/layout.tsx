import { getCurrentActor } from "@/lib/actor";
import { redirect } from "next/navigation";
import { AdminLayoutShell } from "@/components/admin/layout-shell";
import { orderService } from "@/modules/order";

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getCurrentActor();

  if (!actor.isAuthenticated) {
    redirect("/login");
  }

  if (actor.isLocked) {
    redirect("/account-locked");
  }

  const pendingOrdersCount = await orderService.getPendingOrdersCount();

  return (
    <AdminLayoutShell
      actor={{
        name: actor.name,
        email: actor.email,
        role: actor.role ?? undefined,
      }}
      pendingOrdersCount={pendingOrdersCount}
    >
      {children}
    </AdminLayoutShell>
  );
}
