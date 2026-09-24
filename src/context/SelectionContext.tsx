import React, { createContext, useContext, useState, useEffect } from 'react';
import type { StoreProductUI } from '../services/storeService';

export type SelectionItem = {
  product: StoreProductUI;
  size: string;
  color: string;
  quantity: number;
};

type SelectionContextType = {
  items: SelectionItem[];
  addItem: (item: SelectionItem) => void;
  removeItem: (id: string, size: string, color: string) => void;
  updateQuantity: (id: string, size: string, color: string, qty: number) => void;
  clearSelection: () => void;
  total: number;
  isDrawerOpen: boolean;
  setDrawerOpen: (isOpen: boolean) => void;
};

const SelectionContext = createContext<SelectionContextType | undefined>(undefined);

export const SelectionProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<SelectionItem[]>(() => {
    try {
      const saved = localStorage.getItem('nk_selection');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error('Error loading cart items from localStorage:', err);
      return [];
    }
  });

  const [isDrawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('nk_selection', JSON.stringify(items));
    } catch (err) {
      console.error('Error saving cart items to localStorage:', err);
    }
  }, [items]);

  const addItem = (item: SelectionItem) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.product.id === item.product.id && i.size === item.size && i.color === item.color
      );
      if (existing) {
        return prev.map((i) => (i === existing ? { ...i, quantity: i.quantity + item.quantity } : i));
      }
      return [...prev, item];
    });
    setDrawerOpen(true);
  };

  const removeItem = (id: string, size: string, color: string) => {
    setItems((prev) => prev.filter((i) => !(i.product.id === id && i.size === size && i.color === color)));
  };

  const updateQuantity = (id: string, size: string, color: string, qty: number) => {
    if (qty < 1) return;
    setItems((prev) =>
      prev.map((i) => (i.product.id === id && i.size === size && i.color === color ? { ...i, quantity: qty } : i))
    );
  };

  const clearSelection = () => {
    setItems([]);
  };

  const total = items.reduce((acc, item) => {
    const price = item.product.promotional_price && item.product.promotional_price > 0 ? item.product.promotional_price : item.product.price;
    return acc + price * item.quantity;
  }, 0);

  return (
    <SelectionContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearSelection,
        total,
        isDrawerOpen,
        setDrawerOpen
      }}
    >
      {children}
    </SelectionContext.Provider>
  );
};

export const useSelection = () => {
  const context = useContext(SelectionContext);
  if (!context) throw new Error('useSelection must be used within SelectionProvider');
  return context;
};
