"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  createStaffUserAction,
  toggleStaffStatusAction,
  deleteStaffUserAction,
} from "@/modules/settings/actions";
import type { StaffUserItem } from "@/modules/settings/types";
import {
  UserPlus,
  Lock,
  Unlock,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
} from "lucide-react";

interface StaffManagerProps {
  initialStaffList: StaffUserItem[];
}

export function StaffManager({ initialStaffList }: StaffManagerProps) {
  const router = useRouter();
  const [staffList, setStaffList] = React.useState<StaffUserItem[]>(initialStaffList);
  const [addDialogOpen, setAddDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [selectedStaff, setSelectedStaff] = React.useState<StaffUserItem | null>(null);

  const [createForm, setCreateForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = React.useState(false);
  const [actionLoadingId, setActionLoadingId] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    setStaffList(initialStaffList);
  }, [initialStaffList]);

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await createStaffUserAction(createForm);
    setLoading(false);

    if (result.success) {
      setSuccessMessage("Đã tạo tài khoản nhân viên mới thành công.");
      setAddDialogOpen(false);
      setCreateForm({ name: "", email: "", phone: "", password: "" });
      router.refresh();
    } else {
      setErrorMessage(result.error || "Không thể tạo tài khoản nhân viên.");
    }
  };

  const handleToggleStatus = async (staff: StaffUserItem) => {
    const nextStatus = staff.status === "ACTIVE" ? "LOCKED" : "ACTIVE";
    setActionLoadingId(staff.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await toggleStaffStatusAction(staff.id, nextStatus);
    setActionLoadingId(null);

    if (result.success) {
      setSuccessMessage(
        nextStatus === "LOCKED"
          ? `Đã tạm khóa tài khoản của ${staff.name}.`
          : `Đã mở khóa tài khoản của ${staff.name}.`
      );
      router.refresh();
    } else {
      setErrorMessage(result.error || "Không thể thay đổi trạng thái nhân viên.");
    }
  };

  const handleDeleteStaff = async () => {
    if (!selectedStaff) return;
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const result = await deleteStaffUserAction(selectedStaff.id);
    setLoading(false);
    setDeleteDialogOpen(false);

    if (result.success) {
      setSuccessMessage(`Đã xóa tài khoản nhân viên ${selectedStaff.name}.`);
      setSelectedStaff(null);
      router.refresh();
    } else {
      setErrorMessage(result.error || "Không thể xóa nhân viên.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Messages */}
      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {successMessage && (
        <Alert className="border-success/20 bg-success-surface text-success">
          <CheckCircle2 className="h-4 w-4 text-success" />
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Staff Management Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <CardTitle className="text-base">Danh sách Tài khoản Nhân viên</CardTitle>
            <CardDescription>
              Nhân viên có quyền quản lý sản phẩm, danh mục, tồn kho và xử lý đơn hàng.
            </CardDescription>
          </div>
          <Button
            onClick={() => setAddDialogOpen(true)}
            className="bg-primary hover:bg-primary-hover text-white font-semibold"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Thêm nhân viên mới
          </Button>
        </CardHeader>
        <CardContent>
          {staffList.length === 0 ? (
            <div className="text-center py-12 border border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">Chưa có tài khoản nhân viên nào.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setAddDialogOpen(true)}
              >
                + Thêm nhân viên đầu tiên
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Họ tên</TableHead>
                      <TableHead>Email đăng nhập</TableHead>
                      <TableHead>Số điện thoại</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staffList.map((staff) => (
                      <TableRow key={staff.id}>
                        <TableCell className="font-semibold">{staff.name}</TableCell>
                        <TableCell className="text-muted-foreground">{staff.email}</TableCell>
                        <TableCell className="text-muted-foreground">{staff.phone ?? "—"}</TableCell>
                        <TableCell>
                          {staff.status === "ACTIVE" ? (
                            <Badge variant="success">Đang hoạt động</Badge>
                          ) : (
                            <Badge variant="destructive">Đã bị khóa</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={actionLoadingId === staff.id}
                            onClick={() => handleToggleStatus(staff)}
                            title={staff.status === "ACTIVE" ? "Tạm khóa" : "Mở khóa"}
                          >
                            {actionLoadingId === staff.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : staff.status === "ACTIVE" ? (
                              <>
                                <Lock className="w-3.5 h-3.5 mr-1 text-warning" />
                                Khóa
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3.5 h-3.5 mr-1 text-success" />
                                Mở
                              </>
                            )}
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:bg-destructive-surface hover:text-destructive"
                            onClick={() => {
                              setSelectedStaff(staff);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden space-y-3">
                {staffList.map((staff) => (
                  <Card
                    key={staff.id}
                    className="p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground text-sm">{staff.name}</span>
                      {staff.status === "ACTIVE" ? (
                        <Badge variant="success">Hoạt động</Badge>
                      ) : (
                        <Badge variant="destructive">Đã khóa</Badge>
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" />
                        <span>{staff.email}</span>
                      </div>
                      {staff.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" />
                          <span>{staff.phone}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        disabled={actionLoadingId === staff.id}
                        onClick={() => handleToggleStatus(staff)}
                      >
                        {staff.status === "ACTIVE" ? (
                          <>
                            <Lock className="w-3.5 h-3.5 mr-1.5 text-warning" />
                            Khóa tài khoản
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3.5 h-3.5 mr-1.5 text-success" />
                            Mở khóa
                          </>
                        )}
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:bg-destructive-surface"
                        onClick={() => {
                          setSelectedStaff(staff);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Add Staff Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Thêm tài khoản nhân viên</DialogTitle>
            <DialogDescription>
              Nhân viên sẽ đăng nhập vào hệ thống quản trị bằng Email và Mật khẩu này.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateStaff} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="staffName">Họ và tên nhân viên *</Label>
              <Input
                id="staffName"
                placeholder="Nguyễn Văn A"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="staffEmail">Email đăng nhập *</Label>
              <Input
                id="staffEmail"
                type="email"
                placeholder="nhanvien@sonloc.vn"
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="staffPhone">Số điện thoại</Label>
              <Input
                id="staffPhone"
                placeholder="0912345678"
                value={createForm.phone}
                onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="staffPassword">Mật khẩu khởi tạo *</Label>
              <Input
                id="staffPassword"
                type="password"
                placeholder="Tối thiểu 6 ký tự"
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddDialogOpen(false)}
                disabled={loading}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-primary-hover text-white font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Đang tạo...
                  </>
                ) : (
                  "Tạo nhân viên"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Staff Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa tài khoản</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa tài khoản nhân viên{" "}
              <span className="font-bold text-foreground">{selectedStaff?.name}</span> (
              {selectedStaff?.email}) không? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteStaff}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Đang xóa...
                </>
              ) : (
                "Xác nhận xóa"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
