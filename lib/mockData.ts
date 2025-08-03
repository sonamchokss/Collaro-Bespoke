import { faker } from "@faker-js/faker"
import { format } from "date-fns"
import type { Customer, Order, OrderItem, CustomSize } from "../types"

// Set a seed for consistent data generation during development
faker.seed(123)

const categories = ["Blazer", "Suit", "Dress", "Shirt", "Trousers", "Coat", "Vest"]
const statuses: ("active" | "inactive" | "pending")[] = ["active", "inactive", "pending"]

function generateCustomSize(): CustomSize {
  return {
    chest: faker.number.int({ min: 32, max: 48 }),
    waist: faker.number.int({ min: 28, max: 42 }),
    hips: faker.number.int({ min: 34, max: 46 }),
  }
}

function generateOrderItem(): OrderItem {
  const category = faker.helpers.arrayElement(categories)
  return {
    orderItemId: faker.string.uuid(),
    itemName: `Bespoke ${faker.commerce.productAdjective()} ${category}`,
    category,
    price: faker.number.int({ min: 200, max: 1500 }),
    customSize: generateCustomSize(),
  }
}

function generateOrder(): Order {
  const itemCount = faker.number.int({ min: 1, max: 4 })
  const items = Array.from({ length: itemCount }, generateOrderItem)
  const totalAmount = items.reduce((sum, item) => sum + item.price, 0)

  return {
    orderId: faker.string.uuid(),
    orderDate: format(faker.date.recent({ days: 365 }), "yyyy-MM-dd"),
    totalAmount,
    items,
  }
}

function generateCustomer(): Customer {
  const orderCount = faker.number.int({ min: 1, max: 15 })
  const revenue = faker.number.int({ min: 500, max: 25000 })
  const createdAt = format(faker.date.past({ years: 2 }), "yyyy-MM-dd")
  const lastOrderDate = format(faker.date.recent({ days: 180 }), "yyyy-MM-dd")

  return {
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    status: faker.helpers.arrayElement(statuses),
    revenue,
    createdAt,
    orderCount,
    lastOrderDate,
  }
}

let mockCustomers: Customer[] = []
let mockOrders: Record<string, Order[]> = {}

try {
  // Generate mock data
  console.log("Generating mock customers...")
  mockCustomers = Array.from({ length: 100 }, generateCustomer)
  console.log(`Generated ${mockCustomers.length} customers`)

  // Generate orders for each customer
  console.log("Generating mock orders...")
  mockCustomers.forEach((customer) => {
    const orderCount = customer.orderCount
    mockOrders[customer.id] = Array.from({ length: orderCount }, generateOrder)
  })

  console.log(`Generated orders for ${Object.keys(mockOrders).length} customers`)
} catch (error) {
  console.error("Error generating mock data:", error)
  // Fallback empty data
  mockCustomers = []
  mockOrders = {}
}

export { mockCustomers, mockOrders }
