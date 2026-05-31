import { useRef } from 'react';
import { MenuCategory } from '../../types';

interface Props {
  categories: MenuCategory[];
  activeId: string;
  onSelect: (id: string) => void;
}

export default function CategoryScroll({ categories, activeId, onSelect }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="px-4 py-3">
      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto pb-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        {categories.map(cat => {
          const active = cat.id === activeId;
          return (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all active:scale-95"
              style={{
                background: active ? '#10b981' : 'rgba(255,255,255,0.07)',
                color: active ? '#fff' : '#9ca3af',
                border: `1px solid ${active ? '#10b981' : 'rgba(255,255,255,0.1)'}`,
                whiteSpace: 'nowrap',
              }}>
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
