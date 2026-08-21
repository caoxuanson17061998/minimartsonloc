import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { normalizePhone } from "@/shared/phone";
import { checkRateLimit } from "./rate-limit";

const loginSchema = z.object({
  email: z.string().optional(),
  phone: z.string().optional(),
  identifier: z.string().optional(),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        phone: { label: "Phone", type: "text" },
        identifier: { label: "Email hoặc Số điện thoại", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, phone, identifier, password } = parsed.data;
        const lookup = (identifier || email || phone || "").trim();
        if (!lookup) {
          return null;
        }

        // Rate limit: 10 attempts per 15 minutes per identifier
        const rateLimitRes = checkRateLimit(`login_${lookup.toLowerCase()}`, {
          limit: 10,
          windowMs: 15 * 60_000,
        });
        if (!rateLimitRes.success) {
          return null;
        }

        let user = null;

        if (lookup.includes("@")) {
          // Look up by email
          user = await prisma.user.findUnique({
            where: { email: lookup.toLowerCase() },
          });
        } else {
          // Look up by normalized phone
          const phoneNormalized = normalizePhone(lookup);
          user = await prisma.user.findFirst({
            where: {
              OR: [
                { phone: phoneNormalized },
                { phone: lookup },
              ],
            },
          });
        }

        if (!user || !user.passwordHash) {
          return null;
        }

        if (user.status === "LOCKED") {
          return null;
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
        };
      },
    }),
  ],
});
