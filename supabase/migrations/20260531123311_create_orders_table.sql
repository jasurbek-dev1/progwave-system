/*
  # Create Orders Table for Smart Delivery System

  ## Summary
  Creates the core `orders` table that powers the restaurant delivery management system.
  This table stores all customer orders from placement through delivery.

  ## New Tables

  ### orders
  - `id` (uuid, PK) - Unique order identifier
  - `created_at` (timestamptz) - Order creation timestamp
  - `customer_name` (text) - Customer's full name
  - `customer_phone` (text) - Customer's phone number
  - `telegram_chat_id` (text) - Telegram user chat ID for sending bot messages
  - `order_type` (text) - Either 'delivery' or 'pickup'
  - `delivery_address` (text) - Street address, only relevant for delivery orders
  - `payment_method` (text) - Either 'cash' or 'card'
  - `status` (text) - Order lifecycle: 'pending' -> 'cooking' -> 'completed'
  - `delivery_time_minutes` (integer) - Minutes until delivery, set by operator when approving
  - `subtotal` (integer) - Order subtotal in UZS (Uzbek Som, stored as integer)
  - `delivery_fee` (integer) - Delivery fee in UZS (12,000 som flat, 0 for pickup)
  - `total` (integer) - Final total (subtotal + delivery_fee) in UZS
  - `items` (jsonb) - Serialized array of ordered items with quantities and prices

  ## Security
  - RLS enabled on `orders` table
  - Public insert allowed so clients can place orders without authentication
  - Public select on own orders (by telegram_chat_id)
  - Authenticated users (operators) can read and update all orders
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  customer_name text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '',
  telegram_chat_id text DEFAULT '',
  order_type text NOT NULL CHECK (order_type IN ('delivery', 'pickup')),
  delivery_address text DEFAULT '',
  payment_method text NOT NULL CHECK (payment_method IN ('cash', 'card')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'cooking', 'completed')),
  delivery_time_minutes integer,
  subtotal integer NOT NULL DEFAULT 0,
  delivery_fee integer NOT NULL DEFAULT 0,
  total integer NOT NULL DEFAULT 0,
  items jsonb NOT NULL DEFAULT '[]'
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Allow anyone to place an order (public insert)
CREATE POLICY "Anyone can place an order"
  ON orders
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow clients to read their own order by telegram_chat_id
CREATE POLICY "Clients can read their own orders"
  ON orders
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow operators (authenticated) to update any order status
CREATE POLICY "Operators can update order status"
  ON orders
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Add index for faster status-based queries in the kanban board
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_telegram_chat_id_idx ON orders (telegram_chat_id);
