import React from "react";
import { categoryService } from "@/modules/catalog/category.service";
import { settingsService } from "@/modules/settings/service";
import { CartProvider } from "@/components/storefront/cart-context";
import { StorefrontHeader } from "@/components/storefront/storefront-header";
import { StorefrontFooter } from "@/components/storefront/storefront-footer";
import type { Category, StoreSettings } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let categories: Category[] = [];
  let settings: StoreSettings | null = null;

  try {
    const res = await Promise.all([
      categoryService.getVisibleCategories(),
      settingsService.getSettings(),
    ]);
    categories = res[0];
    settings = res[1];
  } catch (e) {
    console.warn("StorefrontLayout database fallback:", e);
  }

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <StorefrontHeader categories={categories} settings={settings} />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 md:px-8 py-6">
          {children}
        </main>
        <StorefrontFooter categories={categories} settings={settings} />
      </div>
    </CartProvider>
  );
}
