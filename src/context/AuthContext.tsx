import React, { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../config/firebase";
import { loginUser, registerUser, logoutUser } from "../services/authService";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

export type UserRole = "customer" | "supplier" | "courier";

interface AuthContextType {
  user: { id: string; email: string; role: UserRole; name?: string } | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    role: UserRole
  ) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthContextType["user"]>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser: FirebaseUser | null) => {
        try {
          if (firebaseUser) {
            // User is logged in - fetch their role from Firestore
            const userData = await getUserData(firebaseUser.uid);
            if (userData) {
              setUser({
                id: firebaseUser.uid,
                email: firebaseUser.email || "",
                role: userData.role,
                name: userData.name,
              });
            }
          } else {
            // User is logged out
            setUser(null);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUser(null);
        } finally {
          setIsLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Fetch user role from Firestore
  const getUserData = async (uid: string) => {
    try {
      const { doc, getDoc } = await import("firebase/firestore");
      const { db } = await import("../config/firebase");

      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        return userDoc.data();
      }
      return null;
    } catch (error) {
      console.error("Error getting user data:", error);
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const firebaseUser = await loginUser(email, password);
      // Fetch user role from Firestore
      const userData = await getUserData(firebaseUser.uid);
      if (userData) {
        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email || email,
          role: userData.role,
          name: userData.name,
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    role: UserRole
  ) => {
    try {
      const result = await registerUser(email, password, name, role);
      setUser({
        id: result.uid,
        email: result.email,
        role: result.role,
        name: result.name,
      });
    } catch (error) {
      console.error("Register error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
