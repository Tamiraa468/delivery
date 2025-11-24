import React from "react";
import { View, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Text, Button } from "react-native-paper";

interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string; // emoji or image URL
  onAddToCart: (productId: string) => void;
}

export default function ProductCard({
  id,
  name,
  description,
  price,
  image,
  onAddToCart,
}: ProductCardProps) {
  return (
    <View style={styles.card}>
      {/* Image Section */}
      <View style={styles.imageContainer}>
        <Text style={styles.imagePlaceholder}>{image}</Text>
      </View>

      {/* Title */}
      <Text variant="headlineSmall" style={styles.title}>
        {name}
      </Text>

      {/* Description */}
      <Text variant="bodySmall" style={styles.description} numberOfLines={2}>
        {description}
      </Text>

      {/* Footer: Price Tag + Button */}
      <View style={styles.footer}>
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>${price.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => onAddToCart(id)}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFD700", // Golden Yellow
    borderRadius: 16,
    overflow: "hidden",
    marginVertical: 10,
    marginHorizontal: 8,
    paddingBottom: 0,
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    // Elevation for Android
    elevation: 6,
  },
  imageContainer: {
    width: "100%",
    height: 140,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.05)",
  },
  imagePlaceholder: {
    fontSize: 60,
  },
  title: {
    fontWeight: "700",
    marginTop: 12,
    marginHorizontal: 12,
    color: "#2C2C2C",
  },
  description: {
    color: "#555",
    marginHorizontal: 12,
    marginTop: 6,
    lineHeight: 18,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginHorizontal: 12,
    marginBottom: 12,
  },
  priceTag: {
    backgroundColor: "#FF6B6B", // Bright red for price
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  priceText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 14,
  },
  addButton: {
    backgroundColor: "#1E88E5", // Primary blue
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 28,
    fontWeight: "bold",
    lineHeight: 28,
  },
});
