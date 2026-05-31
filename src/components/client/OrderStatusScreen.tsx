import { useEffect } from 'react';
import { CheckCircle, Clock } from 'lucide-react';
import { useOrderById } from '../../hooks/useOrders';

interface Props {
  orderId: string;
  onClose: () => void;
}

export default function OrderStatusScreen({ orderId, onClose }: Props) {
  const order = useOrderById(orderId);

  const isConfirmed = order?.status === 'cooking' || order?.status === 'completed';
  const deliveryTime = order?.delivery_time_minutes;

  // Try to expand Telegram WebApp to full screen
  useEffect(() => {
    const tg = (window as any).Telegram?.WebApp;
    tg?.expand?.();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
      style={{ background: '#121214' }}>
      {isConfirmed ? (
        <>
          <div className="relative mb-6">
            <div className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,0.15)', border: '2px solid #10b981' }}>
              <CheckCircle size={48} color="#10b981" />
            </div>
            {/* Pulse ring */}
            <div className="absolute inset-0 rounded-full animate-ping"
              style={{ background: 'rgba(16,185,129,0.1)', animationDuration: '1.5s' }} />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Tasdiqlandi! 🎉</h2>
          <p className="text-base leading-relaxed mb-2" style={{ color: '#d1fae5' }}>
            ✅ Buyurtmangiz tasdiqlandi!
          </p>
          {deliveryTime && (
            <p className="text-lg font-semibold mt-2" style={{ color: '#10b981' }}>
              Taomingiz <span className="text-2xl font-bold">{deliveryTime}</span> daqiqada{' '}
              {order?.order_type === 'delivery' ? 'yetkazib beriladi.' : 'tayyor bo\'ladi.'}
            </p>
          )}
          <button
            onClick={onClose}
            className="mt-8 px-8 py-3 rounded-xl font-semibold text-white transition-all active:scale-95"
            style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)' }}>
            Asosiy sahifaga qaytish
          </button>
        </>
      ) : (
        <>
          <div className="relative mb-6">
            <div className="w-24 h-24 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(234,179,8,0.1)', border: '2px solid rgba(234,179,8,0.5)' }}>
              <Clock size={48} color="#eab308" />
            </div>
            {/* Spinner ring */}
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-yellow-400 animate-spin"
              style={{ animationDuration: '2s' }} />
          </div>
          <h2 className="text-xl font-bold text-white mb-4">Operator ko'rib chiqmoqda...</h2>
          <div className="rounded-2xl p-5 max-w-xs w-full text-left"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <p className="text-sm leading-relaxed" style={{ color: '#d1d5db' }}>
              ⏳ Buyurtmangiz operatorga yuborildi! Iltimos, biroz kuting.
            </p>
            <p className="text-sm leading-relaxed mt-2" style={{ color: '#9ca3af' }}>
              Operatorimiz hozir buyurtmangizni ko'rib chiqib, aniq yetkazib berish vaqtini yuboradi.
            </p>
          </div>
          <div className="flex items-center gap-2 mt-6">
            <div className="w-2 h-2 rounded-full animate-bounce bg-emerald-400" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 rounded-full animate-bounce bg-emerald-400" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 rounded-full animate-bounce bg-emerald-400" style={{ animationDelay: '300ms' }} />
          </div>
        </>
      )}
    </div>
  );
}
