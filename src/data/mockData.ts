// Mock authentication users
export const MOCK_USERS = [
  {
    id: "1",
    email: "customer@example.com",
    password: "password",
    role: "customer" as const,
  },
  {
    id: "2",
    email: "supplier@example.com",
    password: "password",
    role: "supplier" as const,
  },
  {
    id: "3",
    email: "courier@example.com",
    password: "password",
    role: "courier" as const,
  },
];

// Mock suppliers with products
export const MOCK_SUPPLIERS = [
  {
    id: "SUP001",
    name: "Quality Tea Supply Co.",
    address: "22 Khan Uul, Sukhbaatar District, UB",
    contact: "+976-99-123456",
    products: [
      { id: "P1", name: "Green Tea (kg)", price: 3.5, unit: "kg", image: "🍵" },
      { id: "P2", name: "Black Tea (kg)", price: 2.5, unit: "kg", image: "☕" },
      {
        id: "P3",
        name: "Herbal Mix (kg)",
        price: 4.0,
        unit: "kg",
        image: "🌿",
      },
      {
        id: "P4",
        name: "Oolong Tea (kg)",
        price: 5.0,
        unit: "kg",
        image: "🫖",
      },
    ],
  },
  {
    id: "SUP002",
    name: "Premium Tea House",
    address: "10 Peace Ave, Chingeltei District, UB",
    contact: "+976-99-654321",
    products: [
      { id: "P5", name: "Chamomile (kg)", price: 3.0, unit: "kg", image: "🌼" },
      {
        id: "P6",
        name: "Jasmine Tea (kg)",
        price: 4.5,
        unit: "kg",
        image: "✨",
      },
    ],
  },
];

// Mock customers (tea shops)
export const MOCK_CUSTOMERS = [
  {
    id: "CUST001",
    shopName: "Tea Corner",
    address: "5 Sukhbaatar Sq, Downtown UB",
    contact: "+976-99-111111",
  },
  {
    id: "CUST002",
    shopName: "Leaf & Bean Cafe",
    address: "15 Nara Tuuji St, Bayanzurkh District",
    contact: "+976-99-222222",
  },
];

// Mock couriers
export const MOCK_COURIERS = [
  {
    id: "COURIER001",
    name: "Bataar",
    phone: "+976-99-555555",
    vehicle: "Motorcycle",
    status: "available",
  },
  {
    id: "COURIER002",
    name: "Ankhaa",
    phone: "+976-99-666666",
    vehicle: "Van",
    status: "available",
  },
];

// Mock products (legacy - for backward compatibility)
export const MOCK_PRODUCTS = [
  { id: "1", name: "Green Tea", price: 3.5, image: "🍵", category: "Tea" },
  { id: "2", name: "Black Tea", price: 2.5, image: "☕", category: "Tea" },
  { id: "3", name: "Herbal Mix", price: 4.0, image: "🌿", category: "Herbal" },
  { id: "4", name: "Oolong Tea", price: 5.0, image: "🫖", category: "Tea" },
  { id: "5", name: "Chamomile", price: 3.0, image: "🌼", category: "Herbal" },
];

// Mock orders
export const MOCK_ORDERS = [
  {
    id: "ORD001",
    customerId: "1",
    items: [
      { productId: "1", quantity: 2, price: 3.5 },
      { productId: "3", quantity: 1, price: 4.0 },
    ],
    total: 11.0,
    status: "Pending" as const,
    createdAt: new Date("2025-10-25"),
    address: "123 Main St, Ulaanbaatar",
  },
  {
    id: "ORD002",
    customerId: "1",
    items: [{ productId: "2", quantity: 3, price: 2.5 }],
    total: 7.5,
    status: "Prepared" as const,
    createdAt: new Date("2025-10-26"),
    address: "456 Peace Ave, Ulaanbaatar",
  },
  {
    id: "ORD003",
    customerId: "1",
    items: [{ productId: "4", quantity: 1, price: 5.0 }],
    total: 5.0,
    status: "Delivered" as const,
    createdAt: new Date("2025-10-24"),
    address: "789 Energy St, Ulaanbaatar",
  },
];

// Mock B2B orders
export const MOCK_B2B_ORDERS = [
  {
    id: "ORD001",
    supplierId: "SUP001",
    customerId: "CUST001",
    courierId: undefined,
    items: [
      {
        productId: "P1",
        productName: "Green Tea (kg)",
        quantity: 5,
        price: 3.5,
      },
      {
        productId: "P3",
        productName: "Herbal Mix (kg)",
        quantity: 2,
        price: 4.0,
      },
    ],
    total: 25.5,
    status: "new" as const,
    paymentStatus: "pending" as const,
    pickupLocation: "22 Khan Uul, Sukhbaatar District, UB",
    deliveryLocation: "5 Sukhbaatar Sq, Downtown UB",
    expectedDelivery: "2025-10-27",
    createdAt: "2025-10-26",
  },
  {
    id: "ORD002",
    supplierId: "SUP001",
    customerId: "CUST002",
    courierId: "COURIER001",
    items: [
      {
        productId: "P2",
        productName: "Black Tea (kg)",
        quantity: 3,
        price: 2.5,
      },
    ],
    total: 7.5,
    status: "picked_up" as const,
    paymentStatus: "pending" as const,
    pickupLocation: "22 Khan Uul, Sukhbaatar District, UB",
    deliveryLocation: "15 Nara Tuuji St, Bayanzurkh District",
    expectedDelivery: "2025-10-26",
    createdAt: "2025-10-25",
  },
  {
    id: "ORD003",
    supplierId: "SUP002",
    customerId: "CUST001",
    courierId: "COURIER002",
    items: [
      {
        productId: "P5",
        productName: "Chamomile (kg)",
        quantity: 1,
        price: 3.0,
      },
    ],
    total: 3.0,
    status: "delivered" as const,
    paymentStatus: "paid" as const,
    pickupLocation: "10 Peace Ave, Chingeltei District, UB",
    deliveryLocation: "5 Sukhbaatar Sq, Downtown UB",
    expectedDelivery: "2025-10-26",
    createdAt: "2025-10-24",
  },
];

// TypeScript Types
export type User = (typeof MOCK_USERS)[0];
export type Product = (typeof MOCK_PRODUCTS)[0];
export type Order = (typeof MOCK_ORDERS)[0];

export type SupplierProduct = {
  id: string;
  name: string;
  price: number;
  unit: string;
  image: string;
};

export type Supplier = {
  id: string;
  name: string;
  address: string;
  contact: string;
  products: SupplierProduct[];
};

export type Customer = {
  id: string;
  shopName: string;
  address: string;
  contact: string;
};

export type Courier = {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  status: "available" | "busy" | "offline";
};

export type OrderItem = {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
};

export type B2BOrder = {
  id: string;
  supplierId: string;
  customerId: string;
  courierId?: string;
  items: OrderItem[];
  total: number;
  status: "new" | "accepted" | "picked_up" | "delivered";
  paymentStatus: "pending" | "paid";
  pickupLocation: string;
  deliveryLocation: string;
  expectedDelivery: string;
  createdAt: string;
};
