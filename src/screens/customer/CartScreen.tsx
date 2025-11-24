import React from "react";
import { View, FlatList, SafeAreaView, Alert } from "react-native";
import { Text, Button, IconButton, Divider } from "react-native-paper";
import { useCart } from "../../context/CartContext";

export default function CartScreen({ navigation }: any) {
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCart();

  const total = getTotal();

  const handleCheckout = () => {
    if (items.length === 0) {
      Alert.alert("Empty Cart", "Please add items before checkout");
      return;
    }
    // Navigate to Orders after checkout
    Alert.alert("Success", "Order placed successfully!", [
      {
        text: "OK",
        onPress: () => {
          clearCart();
          navigation.navigate("Orders");
        },
      },
    ]);
  };

  if (items.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-light">
        <View className="flex-1 justify-center items-center p-4">
          <Text variant="headlineMedium" className="mb-2 text-dark">
            🛒 Cart is Empty
          </Text>
          <Text variant="bodyMedium" className="mb-6 text-gray-500">
            Add products to get started
          </Text>
          <Button
            mode="contained"
            onPress={() => navigation.goBack()}
            className="mt-4 px-6"
          >
            Continue Shopping
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-light">
      <FlatList
        data={items}
        renderItem={({ item }) => (
          <View className="bg-white mx-3 my-1.5 rounded-xl p-3 flex-row items-center justify-between shadow-sm">
            <View className="flex-row items-center flex-1">
              <Text className="text-4xl mr-3">{item.image}</Text>
              <View className="flex-1">
                <Text variant="titleMedium" className="font-semibold text-dark">
                  {item.name}
                </Text>
                <Text variant="bodySmall" className="text-gray-600 mt-1">
                  ${item.price.toFixed(2)} each
                </Text>
              </View>
            </View>

            <View className="flex-row items-center mx-2">
              <IconButton
                icon="minus"
                size={20}
                onPress={() =>
                  updateQuantity(item.productId, item.quantity - 1)
                }
              />
              <Text className="mx-3 font-bold text-base">{item.quantity}</Text>
              <IconButton
                icon="plus"
                size={20}
                onPress={() =>
                  updateQuantity(item.productId, item.quantity + 1)
                }
              />
            </View>

            <View className="items-end">
              <Text variant="titleSmall" className="font-bold text-danger">
                ${(item.price * item.quantity).toFixed(2)}
              </Text>
              <IconButton
                icon="trash-can"
                size={18}
                onPress={() => removeItem(item.productId)}
              />
            </View>
          </View>
        )}
        keyExtractor={(item) => item.productId}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 300 }}
      />

      <Divider className="mx-3 my-2" />

      <View className="absolute bottom-0 left-0 right-0 bg-white p-4 rounded-t-3xl shadow-lg">
        <View className="flex-row justify-between mb-2">
          <Text variant="titleMedium">Subtotal:</Text>
          <Text variant="titleMedium">${total.toFixed(2)}</Text>
        </View>
        <View className="flex-row justify-between mb-2">
          <Text variant="titleMedium">Delivery:</Text>
          <Text variant="titleMedium">$2.00</Text>
        </View>
        <Divider className="my-2" />
        <View className="flex-row justify-between mb-4">
          <Text variant="headlineSmall" className="font-bold text-dark">
            Total:
          </Text>
          <Text variant="headlineSmall" className="font-bold text-secondary">
            ${(total + 2).toFixed(2)}
          </Text>
        </View>

        <Button
          mode="contained"
          onPress={handleCheckout}
          className="mt-4"
          buttonColor="#FFD700"
          textColor="#333"
        >
          Proceed to Checkout
        </Button>
      </View>
    </SafeAreaView>
  );
}
