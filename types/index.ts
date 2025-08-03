export interface CustomSize {
  chest: number
  waist: number
  hips: number
}

export interface OrderItem {
  orderItemId: string
  itemName: string
  category: string
  price: number
  customSize: CustomSize
}

export interface Order {
  orderId: string
  orderDate: string
  totalAmount: number
  items: OrderItem[]
}

export interface Customer {
  id: string
  name: string
  email: string
  status: "active" | "inactive" | "pending"
  revenue: number
  createdAt: string
  orderCount: number
  lastOrderDate: string
}

export interface CustomerListResponse {
  customers: Customer[]
  total: number
  page: number
  limit: number
}
