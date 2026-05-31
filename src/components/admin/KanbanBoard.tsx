import { Order } from '../../types';
import OrderCard from './OrderCard';
import { AlertCircle, ChefHat, CheckCircle } from 'lucide-react';

interface ColumnConfig {
  status: Order['status'];
  label: string;
  Icon: React.ElementType;
  color: string;
  bg: string;
  emptyMsg: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    status: 'pending',
    label: 'Yangi Buyurtmalar',
    Icon: AlertCircle,
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.1)',
    emptyMsg: 'Yangi buyurtmalar yo\'q',
  },
  {
    status: 'cooking',
    label: 'Tayyorlanmoqda',
    Icon: ChefHat,
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.1)',
    emptyMsg: 'Tayyorlanayotgan buyurtmalar yo\'q',
  },
  {
    status: 'completed',
    label: "Yo'lda / Tayyor",
    Icon: CheckCircle,
    color: '#10b981',
    bg: 'rgba(16,185,129,0.1)',
    emptyMsg: 'Bajarilgan buyurtmalar yo\'q',
  },
];

interface Props {
  orders: Order[];
  onUpdated: () => void;
}

export default function KanbanBoard({ orders, onUpdated }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {COLUMNS.map(col => {
        const colOrders = orders.filter(o => o.status === col.status);
        return (
          <div key={col.status} className="flex flex-col gap-3">
            {/* Column header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: col.bg }}>
                  <col.Icon size={16} color={col.color} />
                </div>
                <h3 className="font-semibold text-sm text-white">{col.label}</h3>
              </div>
              {colOrders.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: col.bg, color: col.color }}>
                  {colOrders.length}
                </span>
              )}
            </div>

            {/* Column body */}
            <div className="flex flex-col gap-3 min-h-24">
              {colOrders.length === 0 ? (
                <div className="rounded-2xl py-8 flex items-center justify-center text-xs"
                  style={{ border: '1.5px dashed rgba(255,255,255,0.08)', color: '#4b5563' }}>
                  {col.emptyMsg}
                </div>
              ) : (
                colOrders.map(order => (
                  <OrderCard key={order.id} order={order} onUpdated={onUpdated} />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
