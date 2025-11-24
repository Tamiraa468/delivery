import React from "react";
import { View, FlatList, StyleSheet } from "react-native";
import { Text, List } from "react-native-paper";
import { MOCK_ORDERS } from "../../data/mockData";

export default function OrdersScreen() {
  return (
    <View style={styles.container}>
      <FlatList
        data={MOCK_ORDERS}
        renderItem={({ item }) => (
          <List.Item
            title={`Order ${item.id}`}
            description={`${item.status} - $${item.total.toFixed(2)}`}
            left={() => <Text style={styles.emoji}>📦</Text>}
          />
        )}
        keyExtractor={(item) => item.id}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  emoji: {
    fontSize: 20,
    marginRight: 8,
  },
});
