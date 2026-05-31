import { useState, useMemo } from 'react';
import ClientHeader from '../components/client/ClientHeader';
import CategoryScroll from '../components/client/CategoryScroll';
import MenuGrid from '../components/client/MenuGrid';
import CartDrawer from '../components/client/CartDrawer';
import OrderStatusScreen from '../components/client/OrderStatusScreen';
import { categories, menuItems } from '../data/mockMenu';
import { useCart } from '../hooks/useCart';
import { MenuItem } from '../types';

export default function MenuPage() {
  const [activeCategory, setActiveCategory] = useState(categories[0].id);
  const [cartOpen, setCartOpen] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const { items, addItem, removeItem, clearCart, getQuantity, totalItems, subtotal } = useCart();

  const filteredItems = useMemo(
    () => menuItems.filter(i => i.categoryId === activeCategory),
    [activeCategory]
  );

  // addItem receives MenuItem, but MenuGrid passes it directly
  const handleAdd = (item: MenuItem) => addItem(item);
  // removeItem receives an id, but CartDrawer passes item id — handle add from cart too
  const handleAddFromCart = (itemId: string) => {
    const item = menuItems.find(i => i.id === itemId);
    if (item) addItem(item);
  };

  const handleOrderPlaced = (orderId: string) => {
    clearCart();
    setCartOpen(false);
    setPlacedOrderId(orderId);
  };

  if (placedOrderId) {
    return (
      <OrderStatusScreen
        orderId={placedOrderId}
        onClose={() => setPlacedOrderId(null)}
      />
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#121214' }}>
      <div className="max-w-md mx-auto relative">
        <ClientHeader totalItems={totalItems} onCartClick={() => setCartOpen(true)} />
        <CategoryScroll
          categories={categories}
          activeId={activeCategory}
          onSelect={setActiveCategory}
        />
        <MenuGrid
          items={filteredItems}
          getQuantity={getQuantity}
          onAdd={handleAdd}
          onRemove={removeItem}
        />

        {/* Sticky CTA when cart has items */}
        {totalItems > 0 && !cartOpen && (
          <div className="fixed bottom-0 left-0 right-0 px-4 pb-6 z-30"
            style={{ background: 'linear-gradient(to top, #121214 60%, transparent)' }}>
            <div className="max-w-md mx-auto">
              <button
                onClick={() => setCartOpen(true)}
                className="w-full py-4 rounded-2xl text-white font-bold text-base flex items-center justify-between px-6 transition-all active:scale-98"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 8px 28px rgba(16,185,129,0.4)' }}>
                <span className="flex items-center justify-center w-7 h-7 rounded-lg text-sm font-bold"
                  style={{ background: 'rgba(255,255,255,0.2)' }}>
                  {totalItems}
                </span>
                <span>Savatchani ko'rish</span>
                <span>{subtotal.toLocaleString('uz-UZ')} so'm</span>
              </button>
            </div>
          </div>
        )}

        <CartDrawer
          isOpen={cartOpen}
          items={items}
          subtotal={subtotal}
          onClose={() => setCartOpen(false)}
          onAdd={handleAddFromCart}
          onRemove={removeItem}
          onOrderPlaced={handleOrderPlaced}
        />
      </div>
    </div>
  );
}
