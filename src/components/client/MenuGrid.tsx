import { MenuItem } from '../../types';
import MenuItemCard from './MenuItemCard';

interface Props {
  items: MenuItem[];
  getQuantity: (id: string) => number;
  onAdd: (item: MenuItem) => void;
  onRemove: (id: string) => void;
}

export default function MenuGrid({ items, getQuantity, onAdd, onRemove }: Props) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <span className="text-5xl mb-4">🍽️</span>
        <p className="text-base font-medium" style={{ color: '#6b7280' }}>Bu bo'limda taomlar yo'q</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 px-4 pb-32">
      {items.map(item => (
        <MenuItemCard
          key={item.id}
          item={item}
          quantity={getQuantity(item.id)}
          onAdd={() => onAdd(item)}
          onRemove={() => onRemove(item.id)}
        />
      ))}
    </div>
  );
}
