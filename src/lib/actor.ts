import { auth } from "./auth";
import { prisma } from "./prisma";
import type { Role, UserStatus } from "@prisma/client";

export interface CurrentActor {
  isAuthenticated: boolean;
  isLocked: boolean;
  userId: string | null;
  email: string | null;
  name: string | null;
  role: Role | null;
  status: UserStatus | null;
}

/**
 * Retrieves the current logged-in actor and re-verifies user status against database.
 * If DB is temporarily unreachable, gracefully falls back to JWT session data.
 * If user is locked in DB, returns isLocked=true so UI displays the account locked screen.
 */
export async function getCurrentActor(): Promise<CurrentActor> {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      isAuthenticated: false,
      isLocked: false,
      userId: null,
      email: null,
      name: null,
      role: null,
      status: null,
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
      },
    });

    if (!user) {
      // User was deleted from DB
      return {
        isAuthenticated: false,
        isLocked: false,
        userId: null,
        email: null,
        name: null,
        role: null,
        status: null,
      };
    }

    const isLocked = user.status === "LOCKED";

    return {
      isAuthenticated: true,
      isLocked,
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
    };
  } catch (error) {
    // Database connection failure fallback: trust session token
    console.warn("Failed to re-verify actor status against database, falling back to session JWT:", error);
    return {
      isAuthenticated: true,
      isLocked: session.user.status === "LOCKED",
      userId: session.user.id,
      email: session.user.email ?? null,
      name: session.user.name ?? null,
      role: session.user.role,
      status: session.user.status,
    };
  }
}
