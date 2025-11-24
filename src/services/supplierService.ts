import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  Timestamp,
  collection,
  query,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../config/firebase";

export interface SupplierProfile {
  uid: string;
  fullName: string;
  shopName: string;
  marketLocation: string;
  phoneNumber: string;
  description: string;
  profileImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Get supplier profile from Firestore
 */
export const getSupplierProfile = async (
  uid: string
): Promise<SupplierProfile | null> => {
  try {
    const docRef = doc(db, "suppliers", uid);
    const docSnapshot = await getDoc(docRef);

    if (docSnapshot.exists()) {
      const data = docSnapshot.data();
      return {
        uid,
        fullName: data.fullName,
        shopName: data.shopName,
        marketLocation: data.marketLocation,
        phoneNumber: data.phoneNumber,
        description: data.description,
        profileImage: data.profileImage,
        createdAt: data.createdAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
      };
    }
    return null;
  } catch (error) {
    console.error("Error getting supplier profile:", error);
    throw error;
  }
};

/**
 * Create or update supplier profile
 */
export const updateSupplierProfile = async (
  uid: string,
  profile: Omit<SupplierProfile, "uid" | "createdAt" | "updatedAt">
): Promise<void> => {
  try {
    const docRef = doc(db, "suppliers", uid);
    const existingDoc = await getDoc(docRef);

    if (existingDoc.exists()) {
      // Update existing profile
      await updateDoc(docRef, {
        ...profile,
        updatedAt: Timestamp.now(),
      });
    } else {
      // Create new profile
      await setDoc(docRef, {
        ...profile,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error("Error updating supplier profile:", error);
    throw error;
  }
};

/**
 * Initialize supplier profile with default values
 */
export const initializeSupplierProfile = async (
  uid: string,
  email: string
): Promise<void> => {
  try {
    const existingProfile = await getSupplierProfile(uid);

    if (!existingProfile) {
      await setDoc(doc(db, "suppliers", uid), {
        fullName: "",
        shopName: "",
        marketLocation: "",
        phoneNumber: "",
        description: "",
        profileImage: "",
        email: email,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error("Error initializing supplier profile:", error);
    throw error;
  }
};

/**
 * Subscribe to all suppliers in real-time (for Courier to view)
 */
export const subscribeToAllSuppliers = (
  callback: (suppliers: SupplierProfile[]) => void
): (() => void) => {
  try {
    const q = query(collection(db, "suppliers"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const suppliers: SupplierProfile[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        suppliers.push({
          uid: doc.id,
          fullName: data.fullName,
          shopName: data.shopName,
          marketLocation: data.marketLocation,
          phoneNumber: data.phoneNumber,
          description: data.description,
          profileImage: data.profileImage,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate(),
        } as SupplierProfile);
      });
      callback(suppliers);
    });
    return unsubscribe;
  } catch (error) {
    console.error("Error subscribing to suppliers:", error);
    throw error;
  }
};
