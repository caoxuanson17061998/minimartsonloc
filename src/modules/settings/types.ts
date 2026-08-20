import type { StoreSettings, User, UserStatus } from "@prisma/client";

export type { StoreSettings, User, UserStatus };

export interface StaffUserItem {
  id: string;
  email: string | null;
  phone: string | null;
  name: string;
  role: string;
  status: UserStatus;
  createdAt: Date;
}
