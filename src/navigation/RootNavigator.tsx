import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useAuth } from "../context/AuthContext";

// Auth screens
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";

// Customer screens
import CustomerProductListScreen from "../screens/customer/ProductListScreen";
import CartScreen from "../screens/customer/CartScreen";
import CustomerOrdersScreen from "../screens/customer/OrdersScreen";
import CustomerPostScreen from "../screens/customer/CustomerPostScreen";
import ProfileScreen from "../screens/customer/ProfileScreen";

// Supplier screens
import SupplierOrdersScreen from "../screens/supplier/OrdersScreen";
import OrderDetailsScreen from "../screens/supplier/OrderDetailsScreen";
import SupplierProfileScreen from "../screens/supplier/ProfileScreen";

// Courier screens
import CourierHomeScreen from "../screens/courier/CourierHomeScreen";
import CourierDashboardScreen from "../screens/courier/DashboardScreen";
import DeliveryDetailsScreen from "../screens/courier/DeliveryDetailsScreen";
import CourierProfileScreen from "../screens/courier/ProfileScreen";
import CourierSuppliersScreen from "../screens/courier/SuppliersScreen";

// Debug screens
import FirebaseDebugScreen from "../screens/FirebaseDebugScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function CustomerNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home-outline";

          if (route.name === "ProductList") {
            iconName = focused ? "list" : "list-outline";
          } else if (route.name === "Post") {
            iconName = focused ? "add-circle" : "add-circle-outline";
          } else if (route.name === "Cart") {
            iconName = focused ? "cart" : "cart-outline";
          } else if (route.name === "Orders") {
            iconName = focused ? "receipt" : "receipt-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#2196F3",
        tabBarInactiveTintColor: "#999",
      })}
    >
      <Tab.Screen
        name="ProductList"
        component={CustomerProductListScreen}
        options={{ title: "Products" }}
      />
      <Tab.Screen
        name="Post"
        component={CustomerPostScreen}
        options={{ title: "Post Order" }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: "Cart" }}
      />
      <Tab.Screen
        name="Orders"
        component={CustomerOrdersScreen}
        options={{ title: "My Orders" }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
      <Tab.Screen
        name="FirebaseDebug"
        component={FirebaseDebugScreen}
        options={{ title: "Debug" }}
      />
    </Tab.Navigator>
  );
}

function SupplierNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home-outline";

          if (route.name === "SupplierOrders") {
            iconName = focused ? "receipt" : "receipt-outline";
          } else if (route.name === "Products") {
            iconName = focused ? "cube" : "cube-outline";
          } else if (route.name === "SupplierProfile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#2196F3",
        tabBarInactiveTintColor: "#999",
      })}
    >
      <Tab.Screen
        name="SupplierOrders"
        component={SupplierOrdersScreen}
        options={{ title: "Orders" }}
      />
      <Tab.Screen
        name="Products"
        component={require("../screens/supplier/ProductsScreen").default}
        options={{ title: "Products" }}
      />
      <Tab.Screen
        name="SupplierProfile"
        component={SupplierProfileScreen}
        options={{ title: "Profile" }}
      />
      <Tab.Screen
        name="FirebaseDebugSupplier"
        component={FirebaseDebugScreen}
        options={{ title: "Debug" }}
      />
    </Tab.Navigator>
  );
}

function CourierNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home-outline";

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Deliveries") {
            iconName = focused ? "cube" : "cube-outline";
          } else if (route.name === "Suppliers") {
            iconName = focused ? "storefront" : "storefront-outline";
          } else if (route.name === "CourierProfile") {
            iconName = focused ? "person" : "person-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#2196F3",
        tabBarInactiveTintColor: "#999",
      })}
    >
      <Tab.Screen
        name="Home"
        component={CourierHomeScreen}
        options={{ title: "Available" }}
      />
      <Tab.Screen
        name="Deliveries"
        component={CourierDashboardScreen}
        options={{ title: "My Deliveries" }}
      />
      <Tab.Screen
        name="Suppliers"
        component={CourierSuppliersScreen}
        options={{ title: "Suppliers" }}
      />
      <Tab.Screen
        name="CourierProfile"
        component={CourierProfileScreen}
        options={{ title: "Profile" }}
      />
      <Tab.Screen
        name="FirebaseDebugCourier"
        component={FirebaseDebugScreen}
        options={{ title: "Debug" }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null; // or splash screen
  }

  return (
    <NavigationContainer>
      {!user ? (
        <AuthNavigator />
      ) : user.role === "customer" ? (
        <CustomerNavigator />
      ) : user.role === "supplier" ? (
        <SupplierNavigator />
      ) : (
        <CourierNavigator />
      )}
    </NavigationContainer>
  );
}
