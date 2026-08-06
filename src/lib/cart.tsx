import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { CartLine, Product } from "./shop";

const STORAGE_KEY = "biba-crochet-cart";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  total: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStored(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLines(readStored());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      total: lines.reduce((sum, line) => sum + line.quantity * line.price, 0),
      addItem: (product, quantity = 1) =>
        setLines((current) => {
          const existing = current.find((line) => line.id === product.id);
          if (existing) {
            return current.map((line) =>
              line.id === product.id ? { ...line, quantity: line.quantity + quantity } : line,
            );
          }
          return [
            ...current,
            {
              id: product.id,
              name: product.name,
              price: Number(product.price),
              image_url: product.image_url,
              quantity,
            },
          ];
        }),
      removeItem: (id) => setLines((current) => current.filter((line) => line.id !== id)),
      setQuantity: (id, quantity) =>
        setLines((current) =>
          quantity <= 0
            ? current.filter((line) => line.id !== id)
            : current.map((line) => (line.id === id ? { ...line, quantity } : line)),
        ),
      clear: () => setLines([]),
    };
  }, [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
