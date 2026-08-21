import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@prisma/client",
              message: "UI components and App pages must not import Prisma directly. Use service layer.",
              allowTypeImports: true,
            },
            {
              name: "@/lib/prisma",
              message: "UI components and App pages must not import Prisma singleton directly.",
              allowTypeImports: true,
            },
          ],
          patterns: [
            {
              group: ["@/modules/**/repository", "@/modules/**/*.repository"],
              message: "UI must not import repository directly. Call service methods instead.",
              allowTypeImports: true,
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "src/modules/**/service.ts",
      "src/modules/**/*.service.ts",
      "src/modules/**/actions.ts",
      "src/modules/**/*.actions.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/lib/prisma",
              message: "Service and Action layers must not import prisma singleton directly. Use runInTransaction or pass tx to repository.",
              allowTypeImports: true,
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
