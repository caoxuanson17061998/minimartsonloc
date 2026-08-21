import type { NextAuthConfig } from "next-auth";

/**
 * Edge-compatible Auth.js configuration.
 * IMPORTANT: Do NOT import @prisma/client or prisma in this file!
 * This config is consumed by middleware running on Edge runtime.
 */
export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.status = user.status;
      }
      return token;
    },
    session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "OWNER" | "STAFF" | "CUSTOMER";
        session.user.status = token.status as "ACTIVE" | "LOCKED";
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;
      const status = auth?.user?.status;
      const isAdminRoute = nextUrl.pathname.startsWith("/admin");
      const isLoginRoute = nextUrl.pathname === "/login";
      const isCustomerAuthRoute =
        nextUrl.pathname === "/tai-khoan/dang-nhap" ||
        nextUrl.pathname === "/tai-khoan/dang-ky";
      const isCustomerAccountRoute =
        nextUrl.pathname.startsWith("/tai-khoan") && !isCustomerAuthRoute;

      // If user is locked, redirect to account locked page
      if (isLoggedIn && status === "LOCKED" && nextUrl.pathname !== "/account-locked") {
        return Response.redirect(new URL("/account-locked", nextUrl));
      }

      // If user is logged in and visits admin login page
      if (isLoginRoute && isLoggedIn) {
        if (role === "OWNER" || role === "STAFF") {
          return Response.redirect(new URL("/admin", nextUrl));
        }
        return Response.redirect(new URL("/tai-khoan", nextUrl));
      }

      // If user visits customer auth routes while logged in
      if (isCustomerAuthRoute && isLoggedIn) {
        if (role === "OWNER" || role === "STAFF") {
          return Response.redirect(new URL("/admin", nextUrl));
        }
        return Response.redirect(new URL("/tai-khoan", nextUrl));
      }

      // If admin/staff visits customer account routes (/tai-khoan)
      if (isCustomerAccountRoute && isLoggedIn && (role === "OWNER" || role === "STAFF")) {
        return Response.redirect(new URL("/admin", nextUrl));
      }

      // If user visits protected customer account routes
      if (isCustomerAccountRoute && !isLoggedIn) {
        return Response.redirect(new URL("/tai-khoan/dang-nhap", nextUrl));
      }

      // If trying to access admin routes, must be logged in as OWNER or STAFF
      if (isAdminRoute) {
        if (!isLoggedIn) {
          return false; // Triggers redirect to signIn page
        }

        if (role !== "OWNER" && role !== "STAFF") {
          return Response.redirect(new URL("/login", nextUrl));
        }

        const isOwnerRoute =
          nextUrl.pathname.startsWith("/admin/bao-cao") ||
          nextUrl.pathname.startsWith("/admin/cai-dat");

        // STAFF cannot access Reports and Settings
        if (isOwnerRoute && role !== "OWNER") {
          return Response.redirect(new URL("/admin", nextUrl));
        }

        return true;
      }

      return true;
    },
  },
  providers: [], // Added in auth.ts (Node.js runtime)
};
