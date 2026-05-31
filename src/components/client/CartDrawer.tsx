import { useState, useEffect } from 'react';
import { X, Plus, Minus, Truck, Store, Banknote, CreditCard, ChevronRight } from 'lucide-react';
import { CartItem, NewOrderPayload, OrderType, PaymentMethod } from '../../types';
import { supabase } from '../../services/supabase';
import { DELIVERY_FEE } from '../../data/mockMenu';

interface Props {
  isOpen: boolean;
  items: CartItem[];
  subtotal: number;
  onClose: () => void;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onOrderPlaced: (orderId: string) => void;
}

export default function CartDrawer({
  isOpen, items, subtotal, onClose, onAdd, onRemove, onOrderPlaced,
}: Props) {
  const [orderType, setOrderType] = useState<OrderType>('delivery');
  const [payment, setPayment] = useState<PaymentMethod>('cash');
  const [address, setAddress] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [chatId, setChatId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const deliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  // Try to get Telegram WebApp data
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.initDataUnsafe?.user) {
      const user = tg.initDataUnsafe.user;
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ');
      if (fullName) setName(fullName);
      if (user.id) setChatId(String(user.id));
    }
  }, []);

  const handleSubmit = async () => {
    setError('');
    if (!name.trim()) { setError("Ism kiritilmadi"); return; }
    if (!phone.trim()) { setError("Telefon raqam kiritilmadi"); return; }
    if (orderType === 'delivery' && !address.trim()) { setError("Manzil kiritilmadi"); return; }

    setLoading(true);
    const payload: NewOrderPayload = {
      customer_name: name.trim(),
      customer_phone: phone.trim(),
      telegram_chat_id: chatId.trim(),
      order_type: orderType,
      delivery_address: address.trim(),
      payment_method: payment,
      subtotal,
      delivery_fee: deliveryFee,
      total,
      items: items.map(i => ({
        id: i.menuItem.id,
        name: i.menuItem.name,
        price: i.menuItem.price,
        quantity: i.quantity,
      })),
    };

    const { data, error: dbErr } = await supabase
      .from('orders')
      .insert(payload)
      .select('id')
      .maybeSingle();

    setLoading(false);

    if (dbErr || !data) {
      setError("Xatolik yuz berdi. Qayta urinib ko'ring.");
      return;
    }

    onOrderPlaced(data.id);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 transition-opacity duration-300"
        style={{
          background: 'rgba(0,0,0,0.7)',
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          backdropFilter: 'blur(4px)',
        }}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 flex flex-col transition-transform duration-400"
        style={{
          transform: isOpen ? 'translateY(0)' : 'translateY(100%)',
          maxHeight: '92vh',
          background: '#121214',
          borderRadius: '20px 20px 0 0',
          borderTop: '1px solid rgba(255,255,255,0.1)',
        }}>
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.15)' }} />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <h2 className="text-white font-bold text-lg">Buyurtma</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full transition-all active:scale-90" style={{ background: 'rgba(255,255,255,0.08)' }}>
            <X size={16} color="#9ca3af" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">
          {/* Items list */}
          <div className="space-y-3">
            {items.map(ci => (
              <div key={ci.menuItem.id} className="flex items-center gap-3">
                <img src={ci.menuItem.image} alt={ci.menuItem.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium leading-tight truncate">{ci.menuItem.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#10b981' }}>
                    {(ci.menuItem.price * ci.quantity).toLocaleString('uz-UZ')} so'm
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onRemove(ci.menuItem.id)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all active:scale-90" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <Minus size={13} color="#9ca3af" />
                  </button>
                  <span className="text-white font-bold text-sm w-4 text-center">{ci.quantity}</span>
                  <button onClick={() => onAdd(ci.menuItem.id)} className="w-7 h-7 rounded-lg flex items-center justify-center transition-all active:scale-90" style={{ background: '#10b981' }}>
                    <Plus size={13} color="#fff" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order type */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">Buyurtma turi</label>
            <div className="grid grid-cols-2 gap-2">
              {([['delivery', '🚴', 'Dostavka'], ['pickup', '🏃', 'Olib ketish']] as const).map(([type, icon, label]) => (
                <button
                  key={type}
                  onClick={() => setOrderType(type)}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all active:scale-95"
                  style={{
                    background: orderType === type ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)',
                    border: `1.5px solid ${orderType === type ? '#10b981' : 'rgba(255,255,255,0.1)'}`,
                    color: orderType === type ? '#10b981' : '#9ca3af',
                  }}>
                  <span>{icon}</span>
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {orderType === 'delivery' ? (
              <div className="mt-3">
                <input
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Manzilni kiriting..."
                  className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:ring-1 focus:ring-emerald-500"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
            ) : (
              <div className="mt-3 flex items-start gap-2 p-3 rounded-xl" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <Store size={15} className="flex-shrink-0 mt-0.5" color="#10b981" />
                <p className="text-xs leading-relaxed" style={{ color: '#10b981' }}>
                  Siz kelganingizda mashinangizga olib chiqib beramiz.
                </p>
              </div>
            )}
          </div>

          {/* Customer info */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-white">Kontakt ma'lumotlar</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ismingiz"
              className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:ring-1 focus:ring-emerald-500"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="Telefon raqamingiz (+998...)"
              type="tel"
              className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:ring-1 focus:ring-emerald-500"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
            <input
              value={chatId}
              onChange={e => setChatId(e.target.value)}
              placeholder="Telegram Chat ID (ixtiyoriy)"
              type="text"
              className="w-full rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 outline-none focus:ring-1 focus:ring-emerald-500"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
          </div>

          {/* Payment */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">To'lov usuli</label>
            <div className="grid grid-cols-2 gap-2">
              {([['cash', Banknote, 'Naqd pul'] as const, ['card', CreditCard, 'Plastik karta'] as const]).map(([method, Icon, label]) => (
                <button
                  key={method}
                  onClick={() => setPayment(method)}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all active:scale-95"
                  style={{
                    background: payment === method ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)',
                    border: `1.5px solid ${payment === method ? '#10b981' : 'rgba(255,255,255,0.1)'}`,
                    color: payment === method ? '#10b981' : '#9ca3af',
                  }}>
                  <Icon size={15} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Receipt */}
          <div className="rounded-2xl p-4 space-y-2" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex justify-between items-center">
              <span className="text-sm" style={{ color: '#9ca3af' }}>Subtotal</span>
              <span className="text-sm text-white font-medium">{subtotal.toLocaleString('uz-UZ')} so'm</span>
            </div>
            {orderType === 'delivery' && (
              <div className="flex justify-between items-center">
                <span className="text-sm flex items-center gap-1" style={{ color: '#9ca3af' }}>
                  <Truck size={12} /> Yo'l haqi
                </span>
                <span className="text-sm text-white font-medium">{DELIVERY_FEE.toLocaleString('uz-UZ')} so'm</span>
              </div>
            )}
            <div className="border-t pt-2 flex justify-between items-center" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
              <span className="text-white font-bold">Jami to'lov</span>
              <span className="font-bold text-lg" style={{ color: '#10b981' }}>{total.toLocaleString('uz-UZ')} so'm</span>
            </div>
          </div>

          {error && (
            <p className="text-sm text-center py-2 px-3 rounded-xl" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)' }}>{error}</p>
          )}
        </div>

        {/* CTA */}
        <div className="px-5 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <button
            onClick={handleSubmit}
            disabled={loading || items.length === 0}
            className="w-full py-4 rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: '0 8px 24px rgba(16,185,129,0.35)' }}>
            {loading ? (
              <span>Yuborilmoqda...</span>
            ) : (
              <>
                <span>🟢 BUYURTMANI TASDIQLASH</span>
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
