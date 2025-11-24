import React, { useState } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Modal,
  ScrollView,
} from "react-native";
import { Text, Button, Card, Divider, IconButton } from "react-native-paper";
import {
  MOCK_B2B_ORDERS,
  MOCK_CUSTOMERS,
  MOCK_SUPPLIERS,
  B2BOrder,
} from "../../data/mockData";

export default function CourierDashboardScreen() {
  const [orders, setOrders] = useState<B2BOrder[]>(
    (MOCK_B2B_ORDERS as B2BOrder[]).filter(
      (o) => o.status === "picked_up" || o.status === "delivered"
    )
  );
  const [selectedOrder, setSelectedOrder] = useState<B2BOrder | null>(null);
  const [detailsVisible, setDetailsVisible] = useState(false);

  const handleStatusChange = (
    orderId: string,
    newStatus: "picked_up" | "delivered"
  ) => {
    setOrders(
      orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  const getCustomerName = (customerId: string) => {
    const customer = MOCK_CUSTOMERS.find((c) => c.id === customerId);
    return customer?.shopName || "Unknown";
  };

  const getSupplierName = (supplierId: string) => {
    const supplier = MOCK_SUPPLIERS.find((s) => s.id === supplierId);
    return supplier?.name || "Unknown";
  };

  const statusColor = { picked_up: "#FF9800", delivered: "#8BC34A" };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={{ fontWeight: "700" }}>
          Assigned Orders
        </Text>
        <Text style={{ marginTop: 4, fontSize: 12, color: "#666" }}>
          {orders.length} deliveries
        </Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 40, marginBottom: 8 }}>🚗</Text>
          <Text variant="bodyMedium" style={{ color: "#666" }}>
            No pending deliveries
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Card style={styles.orderCard}>
              <Card.Content>
                <View style={styles.orderHeader}>
                  <View style={{ flex: 1 }}>
                    <Text variant="labelLarge" style={{ fontWeight: "700" }}>
                      {item.id}
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={{ color: "#666", marginTop: 4 }}
                    >
                      To: {getCustomerName(item.customerId)}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: (statusColor as any)[item.status] },
                    ]}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontSize: 11,
                        fontWeight: "600",
                      }}
                    >
                      {item.status.replace("_", " ").toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Divider style={{ marginVertical: 8 }} />

                <View style={styles.infoSection}>
                  <View style={styles.infoRow}>
                    <Text variant="bodySmall" style={styles.label}>
                      From:
                    </Text>
                    <Text variant="bodySmall" style={styles.value}>
                      {getSupplierName(item.supplierId)}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text variant="bodySmall" style={styles.label}>
                      Items:
                    </Text>
                    <Text variant="bodySmall" style={styles.value}>
                      {item.items.length} product
                      {item.items.length !== 1 ? "s" : ""}
                    </Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text variant="bodySmall" style={styles.label}>
                      Total:
                    </Text>
                    <Text variant="labelSmall" style={{ fontWeight: "700" }}>
                      ${item.total.toFixed(2)}
                    </Text>
                  </View>
                </View>

                <Divider style={{ marginVertical: 8 }} />

                <View style={styles.actionRow}>
                  <Button
                    mode="outlined"
                    onPress={() => {
                      setSelectedOrder(item);
                      setDetailsVisible(true);
                    }}
                    style={{ flex: 1 }}
                  >
                    Details
                  </Button>
                  {item.status === "picked_up" && (
                    <Button
                      mode="contained"
                      buttonColor="#8BC34A"
                      onPress={() => handleStatusChange(item.id, "delivered")}
                      style={{ flex: 1, marginLeft: 8 }}
                    >
                      Mark Delivered
                    </Button>
                  )}
                </View>
              </Card.Content>
            </Card>
          )}
        />
      )}

      {/* Order Details Modal */}
      <Modal
        visible={detailsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailsVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text variant="headlineSmall">Delivery Details</Text>
            <IconButton
              icon="close"
              size={24}
              onPress={() => setDetailsVisible(false)}
            />
          </View>
          <ScrollView style={styles.modalContent}>
            {selectedOrder && (
              <>
                <Card style={styles.card}>
                  <Card.Title title={selectedOrder.id} />
                  <Divider />
                  <Card.Content>
                    <View style={styles.infoRow}>
                      <Text variant="bodySmall" style={styles.label}>
                        From Supplier:
                      </Text>
                      <Text variant="bodySmall" style={styles.value}>
                        {getSupplierName(selectedOrder.supplierId)}
                      </Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text variant="bodySmall" style={styles.label}>
                        To Customer:
                      </Text>
                      <Text variant="bodySmall" style={styles.value}>
                        {getCustomerName(selectedOrder.customerId)}
                      </Text>
                    </View>
                  </Card.Content>
                </Card>

                <Card style={styles.card}>
                  <Card.Title title="Locations" />
                  <Divider />
                  <Card.Content>
                    <Text
                      variant="labelSmall"
                      style={{ fontWeight: "600", marginBottom: 4 }}
                    >
                      📍 Pickup:
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={{ color: "#666", marginBottom: 12 }}
                    >
                      {selectedOrder.pickupLocation}
                    </Text>
                    <Text
                      variant="labelSmall"
                      style={{ fontWeight: "600", marginBottom: 4 }}
                    >
                      📍 Delivery:
                    </Text>
                    <Text variant="bodySmall" style={{ color: "#666" }}>
                      {selectedOrder.deliveryLocation}
                    </Text>
                  </Card.Content>
                </Card>

                <Card style={styles.card}>
                  <Card.Title title="Items" />
                  <Divider />
                  <Card.Content>
                    {selectedOrder.items.map((item, idx) => (
                      <View key={idx}>
                        <View style={styles.itemRow}>
                          <View style={{ flex: 1 }}>
                            <Text
                              variant="bodyMedium"
                              style={{ fontWeight: "600" }}
                            >
                              {item.productName}
                            </Text>
                            <Text variant="bodySmall" style={{ color: "#666" }}>
                              {item.quantity} units @ ${item.price.toFixed(2)}
                            </Text>
                          </View>
                          <Text
                            variant="labelMedium"
                            style={{ fontWeight: "700" }}
                          >
                            ${(item.quantity * item.price).toFixed(2)}
                          </Text>
                        </View>
                        {idx < selectedOrder.items.length - 1 && (
                          <Divider style={{ marginVertical: 8 }} />
                        )}
                      </View>
                    ))}
                  </Card.Content>
                </Card>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 12,
    paddingBottom: 20,
  },
  orderCard: {
    marginBottom: 12,
    borderRadius: 12,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  infoSection: {
    gap: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    color: "#666",
    fontWeight: "500",
  },
  value: {
    color: "#333",
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalContent: {
    padding: 12,
  },
  card: {
    marginBottom: 12,
    borderRadius: 12,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
});
