"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { CheckCircle2, X, ArrowRight } from "lucide-react";

export interface CartItem {
  variantId: string;
  productId: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  totalCount: number;
  addItem: (variantId: string, productId: string, quantity?: number, customMessage?: string) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  toastMessage: string | null;
  dismissToast: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "minimart_sonloc_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load cart from localStorage", e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save to localStorage whenever items change (after initialization)
  useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.error("Failed to save cart to localStorage", e);
      }
    }
  }, [items, isInitialized]);

  // Listen to external storage updates (e.g. from other tabs or e2e test helpers)
  useEffect(() => {
    const handleCartUpdated = () => {
      try {
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        const parsed: CartItem[] = stored ? JSON.parse(stored) : [];
        setItems((current) => {
          if (JSON.stringify(current) === JSON.stringify(parsed)) {
            return current;
          }
          return parsed;
        });
      } catch (e) {
        console.error("Failed to sync cart", e);
      }
    };

    window.addEventListener("cart_updated", handleCartUpdated);
    window.addEventListener("storage", handleCartUpdated);

    return () => {
      window.removeEventListener("cart_updated", handleCartUpdated);
      window.removeEventListener("storage", handleCartUpdated);
    };
  }, []);

  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = useCallback((msg: string) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToastMessage(null);
  }, []);

  const addItem = useCallback(
    (variantId: string, productId: string, quantity: number = 1, customMessage?: string) => {
      if (quantity <= 0) return;
      setItems((prev) => {
        const index = prev.findIndex((i) => i.variantId === variantId);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            quantity: updated[index].quantity + quantity,
          };
          return updated;
        } else {
          return [...prev, { variantId, productId, quantity }];
        }
      });
      showToast(customMessage || "Đã thêm sản phẩm vào giỏ hàng thành công!");
    },
    [showToast]
  );

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.variantId !== variantId));
    } else {
      setItems((prev) =>
        prev.map((i) => (i.variantId === variantId ? { ...i, quantity } : i))
      );
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        toastMessage,
        dismissToast,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="bg-card text-card-foreground border border-border/80 shadow-2xl rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3.5 ring-1 ring-black/5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-success-surface border border-success/20 text-success flex items-center justify-center shrink-0 shadow-2xs">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-success uppercase tracking-wider">
                  Giỏ hàng
                </p>
                <p className="text-sm font-medium text-foreground truncate">
                  {toastMessage}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/gio-hang"
                onClick={dismissToast}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <span>Xem giỏ</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={dismissToast}
                className="w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
