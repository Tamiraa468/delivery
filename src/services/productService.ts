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
} from "firebase/firestore";
import { db } from "../config/firebase";

export interface SupplierProduct {
  id: string;
  supplierId: string;
  name: string;
  price: number; // per unit
  unit: string; // kg, L, pieces
  emoji: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Add new product for supplier
 */
export const addProduct = async (
  supplierId: string,
  product: Omit<
    SupplierProduct,
    "id" | "supplierId" | "createdAt" | "updatedAt"
  >
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, "products"), {
      supplierId,
      ...product,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding product:", error);
    throw error;
  }
};

/**
 * Update product
 */
export const updateProduct = async (
  productId: string,
  updates: Partial<SupplierProduct>
): Promise<void> => {
  try {
    await updateDoc(doc(db, "products", productId), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
};

/**
 * Delete product
 */
export const deleteProduct = async (productId: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, "products", productId));
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
};

/**
 * Get all products for supplier
 */
export const getSupplierProducts = async (
  supplierId: string
): Promise<SupplierProduct[]> => {
  try {
    const q = query(
      collection(db, "products"),
      where("supplierId", "==", supplierId)
    );
    const querySnapshot = await getDocs(q);
    const products: SupplierProduct[] = [];
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      } as SupplierProduct);
    });
    return products;
  } catch (error) {
    console.error("Error getting products:", error);
    throw error;
  }
};

/**
 * Subscribe to supplier products in real-time
 */
export const subscribeToSupplierProducts = (
  supplierId: string,
  callback: (products: SupplierProduct[]) => void
): (() => void) => {
  try {
    const q = query(
      collection(db, "products"),
      where("supplierId", "==", supplierId)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const products: SupplierProduct[] = [];
      snapshot.forEach((doc) => {
        products.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
        } as SupplierProduct);
      });
      callback(products);
    });
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to products:", error);
    throw error;
  }
};

/**
 * Get all products from all suppliers
 */
export const getAllProducts = async (): Promise<SupplierProduct[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, "products"));
    const products: SupplierProduct[] = [];
    querySnapshot.forEach((doc) => {
      products.push({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        updatedAt: doc.data().updatedAt?.toDate(),
      } as SupplierProduct);
    });
    return products;
  } catch (error) {
    console.error("Error getting all products:", error);
    throw error;
  }
};

/**
 * Subscribe to all products in real-time
 */
export const subscribeToAllProducts = (
  callback: (products: SupplierProduct[]) => void
): (() => void) => {
  try {
    const unsubscribe = onSnapshot(collection(db, "products"), (snapshot) => {
      const products: SupplierProduct[] = [];
      snapshot.forEach((doc) => {
        products.push({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          updatedAt: doc.data().updatedAt?.toDate(),
        } as SupplierProduct);
      });
      callback(products);
    });
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to all products:", error);
    throw error;
  }
};
