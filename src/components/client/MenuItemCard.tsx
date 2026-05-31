import { Plus, Minus } from 'lucide-react';
import { MenuItem } from '../../types';

interface Props {
  item: MenuItem;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}

export default function MenuItemCard({ item, quantity, onAdd, onRemove }: Props) {
  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-col transition-transform active:scale-95"
      style={{ background: '#1a1a1e', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="relative">
        <img
          src={item.image}
          alt={item.name}
          className="w-full object-cover"
          style={{ height: '140px' }}
          onError={e => {
            (e.target as HTMLImageElement).src =
              'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=400';
          }}
        />
        {item.badge && (
          <span
            className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-white text-xs font-bold"
            style={{ background: item.badge === 'Spicy' ? '#ef4444' : item.badge === 'Fresh' ? '#3b82f6' : '#10b981', fontSize: '10px' }}>
            {item.badge}
          </span>
        )}
      </div>
      <div className="p-3 flex flex-col flex-1">
        <h3 className="text-white font-semibold text-sm leading-tight mb-1">{item.name}</h3>
        <p className="text-xs mb-3 flex-1 leading-relaxed" style={{ color: '#6b7280' }}>{item.description}</p>
        <div className="flex items-center justify-between mt-auto">
          <span className="font-bold text-sm" style={{ color: '#10b981' }}>
            {item.price.toLocaleString('uz-UZ')} so'm
          </span>
          {quantity === 0 ? (
            <button
              onClick={onAdd}
              className="flex items-center justify-center w-8 h-8 rounded-xl transition-all active:scale-90"
              style={{ background: '#10b981' }}>
              <Plus size={16} color="#fff" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={onRemove}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all active:scale-90"
                style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.4)' }}>
                <Minus size={13} color="#10b981" />
              </button>
              <span className="text-white font-bold text-sm w-4 text-center">{quantity}</span>
              <button
                onClick={onAdd}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all active:scale-90"
                style={{ background: '#10b981' }}>
                <Plus size={13} color="#fff" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
