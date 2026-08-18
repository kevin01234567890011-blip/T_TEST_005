export type Role = 'CUSTOMER' | 'ADMIN'
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
export type PaymentMethod = 'CASH_ON_DELIVERY'

export interface Product {
  id: number
  name: string
  description: string
  price: number | string
  image_url: string | null
  created_at?: string
  updated_at?: string
}

export interface Profile {
  id: string
  first_name: string | null
  last_name: string | null
  email: string | null
  phone: string | null
  address: string | null
  role: Role
  created_at?: string
  updated_at?: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface CartCookieItem {
  productId: number
  quantity: number
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: number
  quantity: number
  unit_price: number | string
  product?: Product | null
}

export interface Order {
  id: string
  user_id: string
  total_amount: number | string
  status: OrderStatus
  payment_method: PaymentMethod
  phone: string
  address: string
  created_at: string
  updated_at?: string
  order_items?: OrderItem[]
}
