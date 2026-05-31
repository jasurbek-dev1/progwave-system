import { ShoppingBag } from 'lucide-react';

interface Props {
  totalItems: number;
  onCartClick: () => void;
}

export default function ClientHeader({ totalItems, onCartClick }: Props) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3"
      style={{ background: 'rgba(18,18,20,0.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
          🍽️
        </div>
        <div>
          <h1 className="text-white font-bold text-sm leading-tight">Lazzat Kitchen</h1>
          <p className="text-xs leading-tight" style={{ color: '#6b7280' }}>Tez yetkazib berish</p>
        </div>
      </div>
      <button
        onClick={onCartClick}
        className="relative flex items-center justify-center w-10 h-10 rounded-xl transition-all active:scale-90"
        style={{ background: totalItems > 0 ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${totalItems > 0 ? 'rgba(16,185,129,0.4)' : 'rgba(255,255,255,0.1)'}` }}>
        <ShoppingBag size={18} color={totalItems > 0 ? '#10b981' : '#9ca3af'} />
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center"
            style={{ background: '#10b981', fontSize: '10px' }}>
            {totalItems > 9 ? '9+' : totalItems}
          </span>
        )}
      </button>
    </header>
  );
}
