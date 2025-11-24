import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  onSnapshot,
  Timestamp,
  orderBy,
} from "firebase/firestore";
import { db } from "../config/firebase";

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  price: number;
  subtotal: number;
}

export interface OrderLocation {
  address: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface B2BOrder {
  id: string;
  supplierId: string;
  customerId: string;
  courierId?: string;
  items: OrderItem[];
  total: number;
  status: "new" | "accepted" | "picked_up" | "delivered" | "cancelled";
  paymentStatus: "pending" | "paid";
  pickupLocation: OrderLocation;
  deliveryLocation: OrderLocation;
  pickupTime?: Date;
  deliveryTime?: Date;
  expectedDeliveryTime?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create new order
 */
export const createOrder = async (
  order: Omit<B2BOrder, "id" | "createdAt" | "updatedAt">
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, "orders"), {
      ...order,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating order:", error);
    throw error;
  }
};

/**
 * Update order
 */
export const updateOrder = async (
  orderId: string,
  updates: Partial<B2BOrder>
): Promise<void> => {
  try {
    await updateDoc(doc(db, "orders", orderId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error("Error updating order:", error);
    throw error;
  }
};

/**
 * Get supplier's incoming orders
 */
export const getSupplierOrders = async (
  supplierId: string
): Promise<B2BOrder[]> => {
  try {
    const q = query(
      collection(db, "orders"),
      where("supplierId", "==", supplierId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const orders: B2BOrder[] = [];
    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        pickupTime: doc.data().pickupTime?.toDate(),
        deliveryTime: doc.data().deliveryTime?.toDate(),
        expectedDeliveryTime: doc.data().expectedDeliveryTime?.toDate(),
      } as B2BOrder);
    });
    return orders;
  } catch (error) {
    console.error("Error getting supplier orders:", error);
    throw error;
  }
};

/**
 * Subscribe to supplier's incoming orders in real-time
 */
export const subscribeToSupplierOrders = (
  supplierId: string,
  callback: (orders: B2BOrder[]) => void
): (() => void) => {
  try {
    const q = query(
      collection(db, "orders"),
      where("supplierId", "==", supplierId),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders: B2BOrder[] = [];
      snapshot.forEach((doc) => {
        orders.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
          pickupTime: doc.data().pickupTime?.toDate(),
          deliveryTime: doc.data().deliveryTime?.toDate(),
          expectedDeliveryTime: doc.data().expectedDeliveryTime?.toDate(),
        } as B2BOrder);
      });
      callback(orders);
    });
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to supplier orders:", error);
    throw error;
  }
};

/**
 * Get customer's orders
 */
export const getCustomerOrders = async (
  customerId: string
): Promise<B2BOrder[]> => {
  try {
    const q = query(
      collection(db, "orders"),
      where("customerId", "==", customerId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const orders: B2BOrder[] = [];
    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        pickupTime: doc.data().pickupTime?.toDate(),
        deliveryTime: doc.data().deliveryTime?.toDate(),
        expectedDeliveryTime: doc.data().expectedDeliveryTime?.toDate(),
      } as B2BOrder);
    });
    return orders;
  } catch (error) {
    console.error("Error getting customer orders:", error);
    throw error;
  }
};

/**
 * Subscribe to customer's orders in real-time
 */
export const subscribeToCustomerOrders = (
  customerId: string,
  callback: (orders: B2BOrder[]) => void
): (() => void) => {
  try {
    const q = query(
      collection(db, "orders"),
      where("customerId", "==", customerId),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders: B2BOrder[] = [];
      snapshot.forEach((doc) => {
        orders.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
          pickupTime: doc.data().pickupTime?.toDate(),
          deliveryTime: doc.data().deliveryTime?.toDate(),
          expectedDeliveryTime: doc.data().expectedDeliveryTime?.toDate(),
        } as B2BOrder);
      });
      callback(orders);
    });
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to customer orders:", error);
    throw error;
  }
};

/**
 * Get courier's assigned orders
 */
export const getCourierOrders = async (
  courierId: string
): Promise<B2BOrder[]> => {
  try {
    const q = query(
      collection(db, "orders"),
      where("courierId", "==", courierId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const orders: B2BOrder[] = [];
    querySnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
        pickupTime: doc.data().pickupTime?.toDate(),
        deliveryTime: doc.data().deliveryTime?.toDate(),
        expectedDeliveryTime: doc.data().expectedDeliveryTime?.toDate(),
      } as B2BOrder);
    });
    return orders;
  } catch (error) {
    console.error("Error getting courier orders:", error);
    throw error;
  }
};

/**
 * Subscribe to courier's orders in real-time
 */
export const subscribeToCourierOrders = (
  courierId: string,
  callback: (orders: B2BOrder[]) => void
): (() => void) => {
  try {
    const q = query(
      collection(db, "orders"),
      where("courierId", "==", courierId),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders: B2BOrder[] = [];
      snapshot.forEach((doc) => {
        orders.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
          pickupTime: doc.data().pickupTime?.toDate(),
          deliveryTime: doc.data().deliveryTime?.toDate(),
          expectedDeliveryTime: doc.data().expectedDeliveryTime?.toDate(),
        } as B2BOrder);
      });
      callback(orders);
    });
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to courier orders:", error);
    throw error;
  }
};

/**
 * Get pending orders (status: new) in real-time for courier home screen
 */
export const subscribeToPendingOrders = (
  callback: (orders: B2BOrder[]) => void
): (() => void) => {
  try {
    const q = query(
      collection(db, "orders"),
      where("status", "==", "new"),
      where("courierId", "==", ""),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders: B2BOrder[] = [];
      snapshot.forEach((doc) => {
        orders.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
          pickupTime: doc.data().pickupTime?.toDate(),
          deliveryTime: doc.data().deliveryTime?.toDate(),
          expectedDeliveryTime: doc.data().expectedDeliveryTime?.toDate(),
        } as B2BOrder);
      });
      callback(orders);
    });
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to pending orders:", error);
    throw error;
  }
};
