import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
  updateProfile,
} from "firebase/auth";
import { auth, db } from "../config/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";

export interface UserRole {
  uid: string;
  email: string;
  role: "customer" | "supplier" | "courier";
  name: string;
  phone?: string;
  address?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Register new user with role
 */
export const registerUser = async (
  email: string,
  password: string,
  name: string,
  role: "customer" | "supplier" | "courier",
  additionalData?: { phone?: string; address?: string }
): Promise<UserRole> => {
  try {
    console.log("[AUTH] Starting registration for:", email);

    // Create auth user
    console.log("[AUTH] Creating Firebase auth user...");
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;
    console.log("[AUTH] Auth user created with UID:", user.uid);

    // Update profile with name
    console.log("[AUTH] Updating profile with name:", name);
    await updateProfile(user, { displayName: name });
    console.log("[AUTH] Profile updated");

    // Create user document in Firestore
    console.log("[AUTH] Creating Firestore document for user...");
    const userData: any = {
      uid: user.uid,
      email: email,
      role: role,
      name: name,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Only add optional fields if they exist
    if (additionalData?.phone) userData.phone = additionalData.phone;
    if (additionalData?.address) userData.address = additionalData.address;

    console.log("[AUTH] Writing to Firestore:", userData);
    await setDoc(doc(db, "users", user.uid), userData);
    console.log("[AUTH] Firestore document created successfully");

    console.log("[AUTH] Registration complete!");
    return userData;
  } catch (error: any) {
    console.error("[AUTH] Registration error:", error);
    console.error("[AUTH] Error code:", error.code);
    console.error("[AUTH] Error message:", error.message);
    throw error;
  }
};

/**
 * Login user
 */
export const loginUser = async (
  email: string,
  password: string
): Promise<User> => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    return userCredential.user;
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
};

/**
 * Logout user
 */
export const logoutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout error:", error);
    throw error;
  }
};

/**
 * Get user role from Firestore
 */
export const getUserRole = async (uid: string): Promise<UserRole | null> => {
  try {
    const userDoc = await getDoc(doc(db, "users", uid));
    if (userDoc.exists()) {
      return userDoc.data() as UserRole;
    }
    return null;
  } catch (error) {
    console.error("Error getting user role:", error);
    throw error;
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
  uid: string,
  updates: Partial<UserRole>
): Promise<void> => {
  try {
    await setDoc(
      doc(db, "users", uid),
      {
        ...updates,
        updatedAt: new Date(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};
