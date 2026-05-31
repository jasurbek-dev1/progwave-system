import { useState } from 'react';
import {
  Clock, Truck, Store, CreditCard, Banknote, CheckCircle, ChefHat, Send
} from 'lucide-react';
import { Order } from '../../types';
import { supabase } from '../../services/supabase';
import { sendOrderConfirmation } from '../../services/telegram';

const TIME_OPTIONS = [30, 40, 50, 60];

interface Props {
  order: Order;
  onUpdated: () => void;
}

export default function OrderCard({ order, onUpdated }: Props) {
  const [selectedTime, setSelectedTime] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState<'idle' | 'sent' | 'failed'>('idle');

  const createdAt = new Date(order.created_at);
  const timeAgo = Math.floor((Date.now() - createdAt.getTime()) / 60000);

  const handleApprove = async () => {
    if (!selectedTime) return;
    setLoading(true);

    const { error } = await supabase
      .from('orders')
      .update({ status: 'cooking', delivery_time_minutes: selectedTime })
      .eq('id', order.id);

    if (!error && order.telegram_chat_id) {
      const result = await sendOrderConfirmation(
        order.telegram_chat_id,
        selectedTime,
        order.order_type
      );
      setTelegramStatus(result.ok ? 'sent' : 'failed');
    }

    setLoading(false);
    onUpdated();
  };

  const handleComplete = async () => {
    setLoading(true);
    await supabase.from('orders').update({ status: 'completed' }).eq('id', order.id);
    setLoading(false);
    onUpdated();
  };

  const statusColors: Record<Order['status'], { bg: string; text: string; border: string }> = {
    pending: { bg: 'rgba(245,158,11,0.1)', text: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
    cooking: { bg: 'rgba(59,130,246,0.1)', text: '#3b82f6', border: 'rgba(59,130,246,0.3)' },
    completed: { bg: 'rgba(16,185,129,0.1)', text: '#10b981', border: 'rgba(16,185,129,0.3)' },
  };
  const sc = statusColors[order.status];

  const statusLabel = { pending: 'Yangi', cooking: 'Tayyorlanmoqda', completed: 'Bajarildi' };

  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-col"
      style={{
        background: '#1e2028',
        border: `1px solid ${order.status === 'pending' ? 'rgba(245,158,11,0.25)' : 'rgba(255,255,255,0.07)'}`,
        boxShadow: order.status === 'pending' ? '0 0 0 1px rgba(245,158,11,0.1)' : 'none',
      }}>
      {/* Card header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div>
          <span className="text-white font-bold text-sm">#{order.id.slice(0, 8).toUpperCase()}</span>
          <span className="ml-2 text-xs" style={{ color: '#6b7280' }}>{timeAgo}m oldin</span>
        </div>
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: sc.bg, color: sc.text, border: `1px solid ${sc.border}` }}>
          {statusLabel[order.status]}
        </span>
      </div>

      {/* Customer info */}
      <div className="px-4 pt-3 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-white font-semibold text-sm">{order.customer_name || '—'}</p>
            <p className="text-xs mt-0.5" style={{ color: '#9ca3af' }}>{order.customer_phone}</p>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.06)' }}>
            {order.order_type === 'delivery' ? <Truck size={12} color="#10b981" /> : <Store size={12} color="#3b82f6" />}
            <span className="text-xs font-medium" style={{ color: order.order_type === 'delivery' ? '#10b981' : '#3b82f6' }}>
              {order.order_type === 'delivery' ? 'Dostavka' : 'Olib ketish'}
            </span>
          </div>
        </div>
        {order.delivery_address && (
          <p className="text-xs mt-1.5 px-2.5 py-1.5 rounded-lg" style={{ color: '#9ca3af', background: 'rgba(255,255,255,0.04)' }}>
            📍 {order.delivery_address}
          </p>
        )}
      </div>

      {/* Items */}
      <div className="px-4 pb-3">
        <div className="space-y-1">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between items-center text-xs" style={{ color: '#d1d5db' }}>
              <span>{item.quantity}x {item.name}</span>
              <span style={{ color: '#9ca3af' }}>{(item.price * item.quantity).toLocaleString('uz-UZ')} so'm</span>
            </div>
          ))}
        </div>

        {/* Receipt */}
        <div className="mt-3 pt-2 flex items-center justify-between" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-1.5">
            {order.payment_method === 'cash' ? <Banknote size={13} color="#9ca3af" /> : <CreditCard size={13} color="#9ca3af" />}
            <span className="text-xs" style={{ color: '#9ca3af' }}>
              {order.payment_method === 'cash' ? 'Naqd' : 'Plastik'}
            </span>
          </div>
          <span className="font-bold text-sm" style={{ color: '#10b981' }}>
            {order.total.toLocaleString('uz-UZ')} so'm
          </span>
        </div>
      </div>

      {/* Action zone — only for pending orders */}
      {order.status === 'pending' && (
        <div className="px-4 pb-4 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <p className="text-xs font-medium mb-2" style={{ color: '#9ca3af' }}>
            <Clock size={11} className="inline mr-1" />
            Yetkazib berish vaqtini tanlang:
          </p>
          <div className="flex gap-2 flex-wrap mb-3">
            {TIME_OPTIONS.map(t => (
              <button
                key={t}
                onClick={() => setSelectedTime(t)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95"
                style={{
                  background: selectedTime === t ? '#10b981' : 'rgba(255,255,255,0.08)',
                  color: selectedTime === t ? '#fff' : '#9ca3af',
                  border: `1px solid ${selectedTime === t ? '#10b981' : 'rgba(255,255,255,0.1)'}`,
                }}>
                {t} daqiqa
              </button>
            ))}
          </div>
          <button
            onClick={handleApprove}
            disabled={!selectedTime || loading}
            className="w-full py-2.5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-40"
            style={{ background: selectedTime ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.08)' }}>
            {loading ? 'Yuborilmoqda...' : (
              <>
                <Send size={14} />
                🚀 TASDIQLASH VA YUBORISH
              </>
            )}
          </button>
          {telegramStatus === 'sent' && (
            <p className="text-xs text-center mt-1.5" style={{ color: '#10b981' }}>✓ Telegram xabar yuborildi</p>
          )}
          {telegramStatus === 'failed' && (
            <p className="text-xs text-center mt-1.5" style={{ color: '#f59e0b' }}>⚠ Telegram token sozlanmagan</p>
          )}
        </div>
      )}

      {/* Move to completed — cooking orders */}
      {order.status === 'cooking' && (
        <div className="px-4 pb-4 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          {order.delivery_time_minutes && (
            <div className="flex items-center gap-1.5 mb-3">
              <Clock size={13} color="#3b82f6" />
              <span className="text-xs" style={{ color: '#3b82f6' }}>
                {order.delivery_time_minutes} daqiqada {order.order_type === 'delivery' ? 'yetkaziladi' : 'tayyor'}
              </span>
            </div>
          )}
          <button
            onClick={handleComplete}
            disabled={loading}
            className="w-full py-2.5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-40"
            style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)' }}>
            <CheckCircle size={14} color="#10b981" />
            <span style={{ color: '#10b981' }}>Bajarildi deb belgilash</span>
          </button>
        </div>
      )}

      {order.status === 'completed' && order.delivery_time_minutes && (
        <div className="px-4 pb-3 pt-1">
          <div className="flex items-center gap-1.5">
            <ChefHat size={12} color="#9ca3af" />
            <span className="text-xs" style={{ color: '#6b7280' }}>{order.delivery_time_minutes} daqiqada yetkazildi</span>
          </div>
        </div>
      )}
    </div>
  );
}
