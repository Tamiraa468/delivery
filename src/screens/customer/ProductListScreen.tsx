import React from "react";
import { View, FlatList, StyleSheet, SafeAreaView } from "react-native";
import { FAB, Badge, Text } from "react-native-paper";
import { MOCK_PRODUCTS } from "../../data/mockData";
import ProductCard from "../../components/ProductCard";
import { useCart } from "../../context/CartContext";

export default function ProductListScreen({ navigation }: any) {
  const { items, addItem } = useCart();

  const handleAddToCart = (product: any) => {
    addItem(product);
  };

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={MOCK_PRODUCTS}
        renderItem={({ item }) => (
          <ProductCard
            id={item.id}
            name={item.name}
            description={item.category}
            price={item.price}
            image={item.image}
            onAddToCart={handleAddToCart}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />
      {cartCount > 0 && (
        <View style={styles.fabContainer}>
          <FAB
            icon="cart"
            label={`${cartCount}`}
            onPress={() => navigation.navigate("Cart")}
            style={styles.fab}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  listContent: {
    paddingBottom: 80,
  },
  fabContainer: {
    position: "absolute",
    bottom: 16,
    right: 16,
  },
  fab: {
    backgroundColor: "#1E88E5",
  },
});
