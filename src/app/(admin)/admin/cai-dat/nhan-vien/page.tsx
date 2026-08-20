import { getCurrentActor } from "@/lib/actor";
import { redirect } from "next/navigation";
import { settingsService } from "@/modules/settings/service";
import { SettingsNavTabs } from "@/components/admin/settings-nav-tabs";
import { StaffManager } from "@/components/admin/staff-manager";

export default async function StaffManagementPage() {
  const actor = await getCurrentActor();

  if (!actor.isAuthenticated || actor.role !== "OWNER") {
    redirect("/admin");
  }

  const staffList = await settingsService.getStaffUsers(actor);

  return (
    <div className="space-y-6">
      {/* Title & Description */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Cài đặt hệ thống
        </h1>
        <p className="text-sm text-muted-foreground">
          Quản lý thông tin cửa hàng, phương thức thanh toán và tài khoản nhân viên.
        </p>
      </div>

      {/* Tabs */}
      <SettingsNavTabs />

      {/* Staff Manager */}
      <StaffManager initialStaffList={staffList} />
    </div>
  );
}
