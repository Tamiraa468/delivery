import React from "react";
import { View, StyleSheet } from "react-native";
import { Text } from "react-native-paper";

export default function OrderDetailsScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineMedium">Order Details (Demo)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
