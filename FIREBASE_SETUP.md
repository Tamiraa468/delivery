# 🍵 Tea Delivery B2B Platform - Firebase Setup Guide

## Backend Services Ready! 🚀

Backend Firebase + Firestore + Realtime Database setup бүр дараж үүсгэгдлээ.

### 📋 What's Been Created

✅ **Firebase Authentication** (`src/services/authService.ts`)

- Register user with role (customer/supplier/courier)
- Login/Logout
- User profile management
- User role storage in Firestore

✅ **Product Management** (`src/services/productService.ts`)

- Add/Edit/Delete products
- Real-time product list updates
- Get all products from all suppliers
- Subscribe to product changes

✅ **Order Management** (`src/services/orderService.ts`)

- Create orders
- Update order status & payment status
- Get supplier's incoming orders
- Get customer's orders
- Get courier's assigned orders
- Real-time subscriptions for all

### 🔧 Firebase Console Setup (5 minutes)

1. **Create Firebase Project**

   ```
   1. Go to https://console.firebase.google.com/
   2. Click "Create a project"
   3. Project name: "tea-delivery" (or any name)
   4. Click "Continue" → "Create project"
   ```

2. **Enable Authentication**

   ```
   1. Left sidebar → Authentication
   2. Click "Get Started"
   3. Select "Email/Password"
   4. Toggle "Enable" → Save
   ```

3. **Create Firestore Database**

   ```
   1. Left sidebar → Firestore Database
   2. Click "Create database"
   3. Select region: nearest to you
   4. Start in "Test mode" (development)
   5. Click "Create"
   ```

4. **Get Firebase Config**

   ```
   1. Left sidebar → Project Settings (⚙️)
   2. Scroll down → "Your apps" section
   3. Click your web app icon
   4. Copy the firebaseConfig object
   ```

5. **Update .env.local**
   ```
   Copy values from Firebase config to .env.local:
   - apiKey → EXPO_PUBLIC_FIREBASE_API_KEY
   - authDomain → EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN
   - projectId → EXPO_PUBLIC_FIREBASE_PROJECT_ID
   - storageBucket → EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET
   - messagingSenderId → EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
   - appId → EXPO_PUBLIC_FIREBASE_APP_ID
   - databaseURL → EXPO_PUBLIC_FIREBASE_DATABASE_URL
   ```

### 📊 Firestore Collections Structure

```
firestore/
├── users/
│   └── {uid}/
│       ├── email: string
│       ├── role: "customer" | "supplier" | "courier"
│       ├── name: string
│       ├── phone: string (optional)
│       ├── address: string (optional)
│       ├── createdAt: timestamp
│       └── updatedAt: timestamp
│
├── products/
│   └── {productId}/
│       ├── supplierId: string
│       ├── name: string
│       ├── price: number
│       ├── unit: string (kg, L, pieces)
│       ├── emoji: string
│       ├── createdAt: timestamp
│       └── updatedAt: timestamp
│
└── orders/
    └── {orderId}/
        ├── supplierId: string
        ├── customerId: string
        ├── courierId: string (optional)
        ├── items: OrderItem[]
        ├── total: number
        ├── status: "new" | "accepted" | "picked_up" | "delivered" | "cancelled"
        ├── paymentStatus: "pending" | "paid"
        ├── pickupLocation: { address, coordinates }
        ├── deliveryLocation: { address, coordinates }
        ├── pickupTime: timestamp (optional)
        ├── deliveryTime: timestamp (optional)
        ├── expectedDeliveryTime: timestamp (optional)
        ├── notes: string (optional)
        ├── createdAt: timestamp
        └── updatedAt: timestamp
```

### 💻 Using Firebase Services in Components

#### Authentication Example

```tsx
import { loginUser, registerUser, logoutUser } from "../services/authService";

// Register
const handleRegister = async () => {
  const user = await registerUser(
    "supplier@example.com",
    "password123",
    "Quality Tea Supply",
    "supplier",
    { phone: "+976-1234-5678", address: "UB, Mongolia" }
  );
};

// Login
const handleLogin = async () => {
  const user = await loginUser("supplier@example.com", "password123");
};

// Logout
const handleLogout = async () => {
  await logoutUser();
};
```

#### Real-time Product Updates

```tsx
import { subscribeToSupplierProducts } from "../services/productService";
import { useEffect, useState } from "react";

function ProductsScreen({ supplierId }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // Subscribe to real-time updates
    const unsubscribe = subscribeToSupplierProducts(supplierId, (updatedProducts) => {
      setProducts(updatedProducts);
    });

    // Cleanup subscription
    return unsubscribe;
  }, [supplierId]);

  return (
    // Render products with real-time updates
  );
}
```

#### Order Management

```tsx
import {
  createOrder,
  subscribeToSupplierOrders,
  updateOrder
} from "../services/orderService";

// Create order
const handleCreateOrder = async () => {
  const orderId = await createOrder({
    supplierId: "supplier123",
    customerId: "customer123",
    items: [...],
    total: 500000,
    status: "new",
    paymentStatus: "pending",
    pickupLocation: { address: "UB" },
    deliveryLocation: { address: "Downtown" }
  });
};

// Real-time order updates
useEffect(() => {
  const unsubscribe = subscribeToSupplierOrders(supplierId, (orders) => {
    setOrders(orders);
  });
  return unsubscribe;
}, [supplierId]);

// Accept order
const handleAcceptOrder = async (orderId) => {
  await updateOrder(orderId, { status: "accepted" });
};
```

### 🔐 Security Rules (Test Mode)

⚠️ **Important**: Test mode allows anyone to read/write. For production:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users can read their own document
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    // Suppliers can read/write their own products
    match /products/{productId} {
      allow read: if true; // Everyone can see products
      allow write: if request.auth.uid == resource.data.supplierId;
      allow create: if request.auth.uid == request.resource.data.supplierId;
    }

    // Orders access rules
    match /orders/{orderId} {
      allow read: if request.auth.uid == resource.data.supplierId
                     || request.auth.uid == resource.data.customerId
                     || request.auth.uid == resource.data.courierId;
      allow create: if request.auth.uid == request.resource.data.customerId;
      allow update: if request.auth.uid == resource.data.supplierId
                       || request.auth.uid == resource.data.courierId;
    }
  }
}
```

### 🚀 Next Steps

1. ✅ Firebase config өөрчилсөн (.env.local файл сорилго)
2. ⏭️ AuthContext обновить чтобы использовать Firebase вместо mock data
3. ⏭️ ProductsScreen обновить чтобы использовать Firestore real-time
4. ⏭️ OrdersScreen обновить чтобы использовать Firestore real-time
5. ⏭️ Test login/register/products/orders flow

### 📞 Support

- Firebase Console: https://console.firebase.google.com/
- Firestore Docs: https://firebase.google.com/docs/firestore
- Auth Docs: https://firebase.google.com/docs/auth

Сайн байна! Firebase backend Ready! 🎉
