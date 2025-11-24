import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Modal,
  ScrollView,
  Alert,
} from "react-native";
import {
  Text,
  Button,
  Card,
  Divider,
  IconButton,
  Portal,
  Dialog,
  ActivityIndicator,
} from "react-native-paper";
import { useAuth } from "../../context/AuthContext";
import {
  subscribeToSupplierOrders,
  updateOrder,
  B2BOrder,
} from "../../services/orderService";

export default function SupplierOrdersScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<B2BOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<B2BOrder | null>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [paymentConfirmVisible, setPaymentConfirmVisible] = useState(false);
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<
    string | null
  >(null);
  const [submitting, setSubmitting] = useState(false);

  // Subscribe to real-time order updates
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const unsubscribe = subscribeToSupplierOrders(user.id, (updatedOrders) => {
      setOrders(updatedOrders);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "#4CAF50";
      case "accepted":
        return "#2196F3";
      case "picked_up":
        return "#FF9800";
      case "delivered":
        return "#8BC34A";
      default:
        return "#999";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    return status === "paid" ? "#4CAF50" : "#FF6B6B";
  };

  const handleAcceptOrder = async (orderId: string) => {
    setSubmitting(true);
    try {
      await updateOrder(orderId, { status: "accepted" });
      Alert.alert("Success", "Order accepted");
    } catch (error) {
      Alert.alert("Error", "Failed to accept order");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenPaymentDialog = (orderId: string) => {
    setSelectedOrderForPayment(orderId);
    setPaymentConfirmVisible(true);
  };

  const handleMarkAsPaid = async () => {
    if (selectedOrderForPayment) {
      setSubmitting(true);
      try {
        await updateOrder(selectedOrderForPayment, { paymentStatus: "paid" });
        setPaymentConfirmVisible(false);
        setSelectedOrderForPayment(null);
        Alert.alert("Success", "Payment marked as received");
      } catch (error) {
        Alert.alert("Error", "Failed to mark payment");
        console.error(error);
      } finally {
        setSubmitting(false);
      }
    }
  };

  const openOrderDetails = (order: B2BOrder) => {
    setSelectedOrder(order);
    setDetailsModalVisible(true);
  };

  const getCustomerName = (customerId: string) => {
    // For now, use customer ID as fallback
    // In future, you could fetch from Firestore
    return customerId || "Unknown Customer";
  };

  const incomingOrders = orders.filter(
    (o) => o.status === "new" || o.status === "accepted"
  );

  const StatusBadge = ({
    label,
    backgroundColor,
  }: {
    label: string;
    backgroundColor: string;
  }) => (
    <View
      style={[
        {
          backgroundColor,
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 6,
        },
      ]}
    >
      <Text style={{ color: "#fff", fontSize: 11, fontWeight: "600" }}>
        {label}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={{ fontWeight: "700" }}>
          Orders
        </Text>
        <Text style={{ marginTop: 4, fontSize: 12, color: "#666" }}>
          {incomingOrders.length} pending
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 12 }}>Loading orders...</Text>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Text
            variant="headlineMedium"
            style={{ color: "#ccc", marginBottom: 8 }}
          >
            📭
          </Text>
          <Text variant="bodyMedium" style={{ color: "#666" }}>
            No orders yet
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
                      {getCustomerName(item.customerId)}
                    </Text>
                  </View>
                  <View style={styles.statusBadges}>
                    <StatusBadge
                      label={item.status.replace("_", " ").toUpperCase()}
                      backgroundColor={getStatusColor(item.status)}
                    />
                    <StatusBadge
                      label={item.paymentStatus.toUpperCase()}
                      backgroundColor={getPaymentStatusColor(
                        item.paymentStatus
                      )}
                    />
                  </View>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.orderDetails}>
                  <View style={styles.detailRow}>
                    <Text variant="bodySmall" style={styles.label}>
                      Items:
                    </Text>
                    <Text variant="bodySmall" style={styles.value}>
                      {item.items.length} product
                      {item.items.length !== 1 ? "s" : ""}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text variant="bodySmall" style={styles.label}>
                      Total:
                    </Text>
                    <Text
                      variant="labelMedium"
                      style={{ fontWeight: "700", color: "#2C2C2C" }}
                    >
                      ${item.total.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text variant="bodySmall" style={styles.label}>
                      Delivery:
                    </Text>
                    <Text variant="bodySmall" style={styles.value}>
                      {item.expectedDeliveryTime
                        ? new Date(
                            item.expectedDeliveryTime
                          ).toLocaleDateString()
                        : "TBD"}
                    </Text>
                  </View>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.actionRow}>
                  <Button
                    mode="outlined"
                    onPress={() => openOrderDetails(item)}
                    style={{ flex: 1 }}
                  >
                    Details
                  </Button>
                  {item.status === "new" && (
                    <Button
                      mode="contained"
                      onPress={() => handleAcceptOrder(item.id)}
                      buttonColor="#4CAF50"
                      style={{ flex: 1, marginLeft: 8 }}
                    >
                      Accept
                    </Button>
                  )}
                  {item.paymentStatus === "pending" && (
                    <Button
                      mode="contained"
                      onPress={() => handleOpenPaymentDialog(item.id)}
                      buttonColor="#2196F3"
                      style={{ flex: 1, marginLeft: 8 }}
                    >
                      Mark Paid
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
        visible={detailsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailsModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text variant="headlineSmall">Order Details</Text>
            <IconButton
              icon="close"
              size={24}
              onPress={() => setDetailsModalVisible(false)}
            />
          </View>
          <ScrollView style={styles.modalContent}>
            {selectedOrder && (
              <>
                {/* Order Info */}
                <Card style={styles.card}>
                  <Card.Title title={selectedOrder.id} />
                  <Divider />
                  <Card.Content>
                    <View style={styles.infoRow}>
                      <Text variant="bodySmall" style={styles.label}>
                        Customer:
                      </Text>
                      <Text variant="bodySmall" style={styles.value}>
                        {getCustomerName(selectedOrder.customerId)}
                      </Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Text variant="bodySmall" style={styles.label}>
                        Status:
                      </Text>
                      <StatusBadge
                        label={selectedOrder.status
                          .replace("_", " ")
                          .toUpperCase()}
                        backgroundColor={getStatusColor(selectedOrder.status)}
                      />
                    </View>
                    <View style={styles.infoRow}>
                      <Text variant="bodySmall" style={styles.label}>
                        Payment:
                      </Text>
                      <StatusBadge
                        label={selectedOrder.paymentStatus.toUpperCase()}
                        backgroundColor={getPaymentStatusColor(
                          selectedOrder.paymentStatus
                        )}
                      />
                    </View>
                  </Card.Content>
                </Card>

                {/* Items */}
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

                {/* Locations */}
                <Card style={styles.card}>
                  <Card.Title title="Locations" />
                  <Divider />
                  <Card.Content>
                    <Text variant="labelSmall" style={styles.locationLabel}>
                      Pickup From:
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={{ color: "#666", marginBottom: 12 }}
                    >
                      {selectedOrder.pickupLocation?.address || "N/A"}
                    </Text>
                    <Text variant="labelSmall" style={styles.locationLabel}>
                      Deliver To:
                    </Text>
                    <Text variant="bodySmall" style={{ color: "#666" }}>
                      {selectedOrder.deliveryLocation?.address || "N/A"}
                    </Text>
                  </Card.Content>
                </Card>

                {/* Summary */}
                <Card style={styles.card}>
                  <Card.Content>
                    <View style={styles.summaryRow}>
                      <Text variant="bodyMedium">Subtotal:</Text>
                      <Text variant="bodyMedium">
                        ${selectedOrder.total.toFixed(2)}
                      </Text>
                    </View>
                    <Divider style={{ marginVertical: 8 }} />
                    <View style={styles.summaryRow}>
                      <Text variant="labelMedium" style={{ fontWeight: "700" }}>
                        Total:
                      </Text>
                      <Text
                        variant="labelMedium"
                        style={{ fontWeight: "700", color: "#FFD700" }}
                      >
                        ${selectedOrder.total.toFixed(2)}
                      </Text>
                    </View>
                  </Card.Content>
                </Card>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Payment Confirmation Dialog */}
      <Portal>
        <Dialog
          visible={paymentConfirmVisible}
          onDismiss={() => setPaymentConfirmVisible(false)}
        >
          <Dialog.Title>Mark as Paid?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Are you sure you want to mark this order as paid?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setPaymentConfirmVisible(false)}>
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleMarkAsPaid}
              buttonColor="#4CAF50"
            >
              Yes, Mark Paid
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  loadingContainer: {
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
  },
  statusBadges: {
    marginLeft: 12,
  },
  divider: {
    marginVertical: 12,
  },
  orderDetails: {
    gap: 8,
  },
  detailRow: {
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
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  locationLabel: {
    fontWeight: "600",
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
