import { TrendingUp, ShoppingBag, CheckCircle, Clock } from 'lucide-react';
import { Order } from '../../types';

interface Props {
  orders: Order[];
}

export default function StatsCards({ orders }: Props) {
  const today = new Date().toDateString();

  const todayOrders = orders.filter(o => new Date(o.created_at).toDateString() === today);
  const todayRevenue = todayOrders.reduce((s, o) => s + o.total, 0);
  const activeOrders = orders.filter(o => o.status === 'pending' || o.status === 'cooking').length;
  const completedToday = todayOrders.filter(o => o.status === 'completed').length;
  const avgTime = orders.filter(o => o.delivery_time_minutes).reduce((s, o, _, a) => s + (o.delivery_time_minutes ?? 0) / a.length, 0);

  const stats = [
    {
      label: "Bugungi daromad",
      value: `${todayRevenue.toLocaleString('uz-UZ')} so'm`,
      icon: TrendingUp,
      color: '#10b981',
      bg: 'rgba(16,185,129,0.1)',
      change: `${todayOrders.length} buyurtma`,
    },
    {
      label: "Faol buyurtmalar",
      value: String(activeOrders),
      icon: ShoppingBag,
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.1)',
      change: 'Hozir jarayonda',
    },
    {
      label: "Bajarildi (bugun)",
      value: String(completedToday),
      icon: CheckCircle,
      color: '#3b82f6',
      bg: 'rgba(59,130,246,0.1)',
      change: 'Muvaffaqiyatli',
    },
    {
      label: "O'rtacha vaqt",
      value: avgTime > 0 ? `${Math.round(avgTime)} daqiqa` : '—',
      icon: Clock,
      color: '#8b5cf6',
      bg: 'rgba(139,92,246,0.1)',
      change: 'Yetkazib berish',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, idx) => (
        <div
          key={idx}
          className="rounded-2xl p-4 flex flex-col gap-3"
          style={{ background: '#1e2028', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: '#9ca3af' }}>{stat.label}</span>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: stat.bg }}>
              <stat.icon size={17} color={stat.color} />
            </div>
          </div>
          <div>
            <p className="text-xl font-bold text-white leading-tight">{stat.value}</p>
            <p className="text-xs mt-1" style={{ color: stat.color }}>{stat.change}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
