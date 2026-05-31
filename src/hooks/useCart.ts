import { useState, useCallback } from 'react';
import { CartItem, MenuItem } from '../types';

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = useCallback((menuItem: MenuItem) => {
    setItems(prev => {
      const existing = prev.find(i => i.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map(i =>
          i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { menuItem, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((menuItemId: string) => {
    setItems(prev => {
      const existing = prev.find(i => i.menuItem.id === menuItemId);
      if (!existing) return prev;
      if (existing.quantity === 1) return prev.filter(i => i.menuItem.id !== menuItemId);
      return prev.map(i =>
        i.menuItem.id === menuItemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const getQuantity = useCallback(
    (menuItemId: string) => items.find(i => i.menuItem.id === menuItemId)?.quantity ?? 0,
    [items]
  );

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0);

  return { items, addItem, removeItem, clearCart, getQuantity, totalItems, subtotal };
}
