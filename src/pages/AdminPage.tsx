import { useEffect, useRef, useCallback } from 'react';
import { RefreshCw, Bell } from 'lucide-react';
import StatsCards from '../components/admin/StatsCards';
import KanbanBoard from '../components/admin/KanbanBoard';
import { useOrders } from '../hooks/useOrders';

// Subtle chime using Web Audio API
function playChime() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const playNote = (freq: number, start: number, duration: number, vol = 0.25) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + duration);
    };
    playNote(880, 0, 0.3);
    playNote(1108, 0.18, 0.3);
    playNote(1320, 0.36, 0.5);
  } catch (_) {
    // Audio not available
  }
}

export default function AdminPage() {
  const { orders, loading, fetchOrders, setOnNewOrder } = useOrders();
  const newOrderNotifRef = useRef(0);

  const handleNewOrder = useCallback(() => {
    playChime();
    newOrderNotifRef.current += 1;
  }, []);

  useEffect(() => {
    setOnNewOrder(handleNewOrder);
  }, [handleNewOrder, setOnNewOrder]);

  const pendingCount = orders.filter(o => o.status === 'pending').length;

  return (
    <div className="min-h-screen" style={{ background: '#13141a' }}>
      {/* Top nav */}
      <nav className="sticky top-0 z-20 flex items-center justify-between px-6 py-4"
        style={{ background: 'rgba(19,20,26,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
            🍽️
          </div>
          <div>
            <h1 className="text-white font-bold text-base leading-tight">Lazzat Kitchen</h1>
            <p className="text-xs leading-tight" style={{ color: '#6b7280' }}>Operator paneli</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {pendingCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl animate-pulse"
              style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>
              <Bell size={14} color="#f59e0b" />
              <span className="text-xs font-bold" style={{ color: '#f59e0b' }}>{pendingCount} yangi</span>
            </div>
          )}
          <button
            onClick={fetchOrders}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all active:scale-95"
            style={{ background: 'rgba(255,255,255,0.07)', color: '#9ca3af', border: '1px solid rgba(255,255,255,0.1)' }}>
            <RefreshCw size={13} />
            Yangilash
          </button>
        </div>
      </nav>

      <div className="px-5 py-6 max-w-7xl mx-auto space-y-6">
        {/* Stats */}
        <StatsCards orders={orders} />

        {/* Kanban */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold text-lg">Buyurtmalar Taxtasi</h2>
            <span className="text-xs" style={{ color: '#6b7280' }}>
              {orders.length} ta jami buyurtma
            </span>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
            </div>
          ) : (
            <KanbanBoard orders={orders} onUpdated={fetchOrders} />
          )}
        </div>

        {orders.length === 0 && !loading && (
          <div className="text-center py-16">
            <p className="text-5xl mb-4">📭</p>
            <p className="font-semibold text-white mb-1">Hozircha buyurtmalar yo'q</p>
            <p className="text-sm" style={{ color: '#6b7280' }}>Yangi buyurtmalar kelganda bu yerda ko'rinadi</p>
          </div>
        )}
      </div>
    </div>
  );
}
