import React from "react";
import { PaperProvider } from "react-native-paper";
import { AuthProvider } from "../src/context/AuthContext";
import { CartProvider } from "../src/context/CartContext";
import RootNavigator from "../src/navigation/RootNavigator";
import "../globals.css";

export default function RootLayout() {
  return (
    <PaperProvider>
      <AuthProvider>
        <CartProvider>
          <RootNavigator />
        </CartProvider>
      </AuthProvider>
    </PaperProvider>
  );
}
