export type OrderStatus = 'pending' | 'cooking' | 'completed';
export type OrderType = 'delivery' | 'pickup';
export type PaymentMethod = 'cash' | 'card';

export interface MenuCategory {
  id: string;
  name: string;
  icon: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  badge?: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  created_at: string;
  customer_name: string;
  customer_phone: string;
  telegram_chat_id: string;
  order_type: OrderType;
  delivery_address: string;
  payment_method: PaymentMethod;
  status: OrderStatus;
  delivery_time_minutes: number | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  items: OrderItem[];
}

export interface NewOrderPayload {
  customer_name: string;
  customer_phone: string;
  telegram_chat_id: string;
  order_type: OrderType;
  delivery_address: string;
  payment_method: PaymentMethod;
  subtotal: number;
  delivery_fee: number;
  total: number;
  items: OrderItem[];
}
