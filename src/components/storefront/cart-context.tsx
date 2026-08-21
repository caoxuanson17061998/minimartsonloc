"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

export interface CartItem {
  variantId: string;
  productId: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  totalCount: number;
  addItem: (variantId: string, productId: string, quantity?: number) => void;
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

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3000);
  }, []);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const addItem = useCallback(
    (variantId: string, productId: string, quantity: number = 1) => {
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
      showToast("Đã thêm sản phẩm vào giỏ hàng!");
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
        <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-80 bg-foreground text-background px-4 py-3 rounded-lg shadow-lg flex items-center justify-between z-50 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <span className="text-sm font-medium">{toastMessage}</span>
          <button
            onClick={dismissToast}
            className="text-xs text-muted-foreground hover:text-background ml-3"
            aria-label="Đóng"
          >
            ✕
          </button>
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
