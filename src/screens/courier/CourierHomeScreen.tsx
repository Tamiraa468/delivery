import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  FlatList,
  TouchableOpacity,
} from "react-native";
import {
  Text,
  Card,
  Button,
  Dialog,
  Portal,
  Divider,
} from "react-native-paper";
import { useAuth } from "../../context/AuthContext";
import {
  subscribeToPendingOrders,
  B2BOrder,
  updateOrder,
} from "../../services/orderService";
import {
  getSupplierProfile,
  SupplierProfile,
} from "../../services/supplierService";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function CourierHomeScreen() {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [orders, setOrders] = useState<B2BOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [acceptingOrderId, setAcceptingOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<B2BOrder | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [supplierInfo, setSupplierInfo] = useState<SupplierProfile | null>(
    null
  );

  // Subscribe to pending orders on mount
  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const unsubscribe = subscribeToPendingOrders((pendingOrders) => {
        setOrders(pendingOrders);
        setLoading(false);
      });

      // Cleanup subscription on unmount
      return () => unsubscribe();
    } catch (error) {
      console.error("Error loading pending orders:", error);
      setLoading(false);
    }
  }, [user?.id]);

  // Handle take order
  const handleTakeOrder = async (orderId: string) => {
    if (!user?.id) {
      Alert.alert("Error", "User not authenticated");
      return;
    }

    setAcceptingOrderId(orderId);

    try {
      // Update order: set status to "taken" and add courier ID
      await updateOrder(orderId, {
        status: "accepted",
        courierId: user.id,
        updatedAt: new Date(),
      } as any);

      // Close details dialog if open
      setShowDetailsDialog(false);
      setSelectedOrder(null);

      Alert.alert("Success", "Order accepted!");

      // Navigate to "My Deliveries" tab
      navigation.navigate("Deliveries" as never);
    } catch (error) {
      console.error("Error accepting order:", error);
      Alert.alert("Error", "Failed to accept order. Please try again.");
    } finally {
      setAcceptingOrderId(null);
    }
  };

  // Show order details
  const handleShowDetails = async (order: B2BOrder) => {
    setSelectedOrder(order);
    setShowDetailsDialog(true);

    // Load supplier info
    try {
      const supplier = await getSupplierProfile(order.supplierId);
      setSupplierInfo(supplier);
    } catch (error) {
      console.error("Error loading supplier info:", error);
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Please log in to view orders</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6750a4" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerSection}>
        <View style={styles.headerContent}>
          <Ionicons name="home" size={28} color="#6750a4" />
          <View style={styles.headerText}>
            <Text variant="headlineSmall" style={styles.headerTitle}>
              Available Orders
            </Text>
            <Text variant="bodySmall" style={styles.headerSubtitle}>
              {orders.length} pending delivery
              {orders.length !== 1 ? "s" : ""}
            </Text>
          </View>
        </View>
      </View>

      {/* Orders List */}
      {orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-outline" size={64} color="#ccc" />
          <Text variant="headlineSmall" style={styles.emptyTitle}>
            No Orders Available
          </Text>
          <Text variant="bodyMedium" style={styles.emptySubtitle}>
            Check back soon for new delivery requests
          </Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item: order }) => (
            <Card style={styles.orderCard}>
              {/* Order Header */}
              <View style={styles.cardHeader}>
                <View style={styles.orderIdSection}>
                  <Text variant="labelSmall" style={styles.orderLabel}>
                    Order ID
                  </Text>
                  <Text variant="bodyMedium" style={styles.orderId}>
                    {order.id.substring(0, 8).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.statusBadge}>
                  <Ionicons name="time" size={14} color="#fff" />
                  <Text style={styles.statusText}>Pending</Text>
                </View>
              </View>

              <Divider style={styles.divider} />

              {/* Order Info */}
              <View style={styles.cardContent}>
                {/* Customer Location */}
                <View style={styles.infoRow}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="location" size={18} color="#6750a4" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text variant="labelSmall" style={styles.infoLabel}>
                      Delivery Address
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={styles.infoValue}
                      numberOfLines={2}
                    >
                      {order.deliveryLocation.address}
                    </Text>
                  </View>
                </View>

                {/* Items Count */}
                <View style={styles.infoRow}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="cube" size={18} color="#6750a4" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text variant="labelSmall" style={styles.infoLabel}>
                      Items
                    </Text>
                    <Text variant="bodySmall" style={styles.infoValue}>
                      {order.items.length} item
                      {order.items.length !== 1 ? "s" : ""}
                    </Text>
                  </View>
                </View>

                {/* Total */}
                <View style={styles.infoRow}>
                  <View style={styles.infoIcon}>
                    <Ionicons name="cash" size={18} color="#6750a4" />
                  </View>
                  <View style={styles.infoContent}>
                    <Text variant="labelSmall" style={styles.infoLabel}>
                      Total
                    </Text>
                    <Text variant="bodySmall" style={styles.infoValue}>
                      {order.total > 0 ? `$${order.total.toFixed(2)}` : "TBD"}
                    </Text>
                  </View>
                </View>

                {/* Notes */}
                {order.notes && (
                  <View style={styles.notesSection}>
                    <Text variant="labelSmall" style={styles.notesLabel}>
                      Customer Notes:
                    </Text>
                    <Text variant="bodySmall" style={styles.notesText}>
                      {order.notes}
                    </Text>
                  </View>
                )}
              </View>

              <Divider style={styles.divider} />

              {/* Action Buttons */}
              <View style={styles.cardActions}>
                <Button
                  mode="outlined"
                  onPress={() => handleShowDetails(order)}
                  style={styles.detailsButton}
                >
                  Details
                </Button>
                <Button
                  mode="contained"
                  onPress={() => handleTakeOrder(order.id)}
                  loading={acceptingOrderId === order.id}
                  disabled={acceptingOrderId !== null}
                  style={styles.takeButton}
                  buttonColor="#4caf50"
                  icon="check"
                >
                  Take Order
                </Button>
              </View>
            </Card>
          )}
        />
      )}

      {/* Order Details Dialog */}
      <Portal>
        <Dialog
          visible={showDetailsDialog && selectedOrder !== null}
          onDismiss={() => {
            setShowDetailsDialog(false);
            setSelectedOrder(null);
            setSupplierInfo(null);
          }}
        >
          <Dialog.Title>Order Details</Dialog.Title>
          <Dialog.Content>
            {selectedOrder && (
              <ScrollView style={{ maxHeight: 400 }}>
                {/* Supplier Info Section */}
                {supplierInfo && (
                  <>
                    <View style={styles.sectionTitle}>
                      <Ionicons name="storefront" size={16} color="#6750a4" />
                      <Text
                        variant="labelLarge"
                        style={{ marginLeft: 8, fontWeight: "700" }}
                      >
                        Supplier Information
                      </Text>
                    </View>
                    <View style={styles.supplierInfo}>
                      <View style={styles.detailRow}>
                        <Text variant="labelSmall" style={styles.detailLabel}>
                          Shop Name:
                        </Text>
                        <Text variant="bodySmall" style={styles.detailValue}>
                          {supplierInfo.shopName}
                        </Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text variant="labelSmall" style={styles.detailLabel}>
                          Location:
                        </Text>
                        <Text variant="bodySmall" style={styles.detailValue}>
                          {supplierInfo.marketLocation}
                        </Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Text variant="labelSmall" style={styles.detailLabel}>
                          Phone:
                        </Text>
                        <Text
                          variant="bodySmall"
                          style={[
                            styles.detailValue,
                            { color: "#2196F3", fontWeight: "600" },
                          ]}
                        >
                          {supplierInfo.phoneNumber}
                        </Text>
                      </View>
                    </View>
                  </>
                )}

                <Divider style={styles.dialogDivider} />

                {/* Order Info */}
                <View style={styles.sectionTitle}>
                  <Ionicons name="cube" size={16} color="#6750a4" />
                  <Text
                    variant="labelLarge"
                    style={{ marginLeft: 8, fontWeight: "700" }}
                  >
                    Order Information
                  </Text>
                </View>

                {/* Order ID */}
                <View style={styles.detailRow}>
                  <Text variant="labelSmall" style={styles.detailLabel}>
                    Order ID:
                  </Text>
                  <Text variant="bodySmall" style={styles.detailValue}>
                    {selectedOrder.id.substring(0, 8).toUpperCase()}
                  </Text>
                </View>

                {/* Pickup Location */}
                <View style={styles.detailRow}>
                  <Text variant="labelSmall" style={styles.detailLabel}>
                    Pickup:
                  </Text>
                  <Text variant="bodySmall" style={styles.detailValue}>
                    {selectedOrder.pickupLocation.address}
                  </Text>
                </View>

                {/* Delivery Location */}
                <View style={styles.detailRow}>
                  <Text variant="labelSmall" style={styles.detailLabel}>
                    Delivery:
                  </Text>
                  <Text variant="bodySmall" style={styles.detailValue}>
                    {selectedOrder.deliveryLocation.address}
                  </Text>
                </View>

                {/* Items */}
                <View style={styles.detailRow}>
                  <Text variant="labelSmall" style={styles.detailLabel}>
                    Items:
                  </Text>
                </View>
                {selectedOrder.items.map((item, idx) => (
                  <View key={idx} style={[styles.detailRow, styles.itemRow]}>
                    <Text variant="bodySmall">
                      • {item.productName} x{item.quantity} {item.unit}
                    </Text>
                  </View>
                ))}

                {/* Notes */}
                {selectedOrder.notes && (
                  <View style={styles.detailRow}>
                    <Text variant="labelSmall" style={styles.detailLabel}>
                      Notes:
                    </Text>
                    <Text variant="bodySmall" style={styles.detailValue}>
                      {selectedOrder.notes}
                    </Text>
                  </View>
                )}
              </ScrollView>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button
              onPress={() => {
                setShowDetailsDialog(false);
                setSelectedOrder(null);
                setSupplierInfo(null);
              }}
            >
              Close
            </Button>
            {selectedOrder && (
              <Button
                mode="contained"
                onPress={() => handleTakeOrder(selectedOrder.id)}
                loading={acceptingOrderId === selectedOrder.id}
                disabled={acceptingOrderId !== null}
                buttonColor="#4caf50"
              >
                Take Order
              </Button>
            )}
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  headerSection: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: "700",
    color: "#333",
  },
  headerSubtitle: {
    color: "#999",
    marginTop: 2,
  },
  listContainer: {
    padding: 12,
  },
  orderCard: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: "#fff",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  orderIdSection: {
    flex: 1,
  },
  orderLabel: {
    color: "#999",
  },
  orderId: {
    fontWeight: "700",
    color: "#333",
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    backgroundColor: "#ff9800",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: "center",
    gap: 6,
  },
  statusText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  divider: {
    marginVertical: 0,
  },
  cardContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-start",
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    color: "#999",
    fontWeight: "500",
  },
  infoValue: {
    color: "#333",
    marginTop: 4,
    fontWeight: "500",
  },
  notesSection: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  notesLabel: {
    color: "#666",
    fontWeight: "600",
    marginBottom: 4,
  },
  notesText: {
    color: "#333",
    lineHeight: 18,
  },
  cardActions: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  detailsButton: {
    flex: 1,
    borderColor: "#6750a4",
  },
  takeButton: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  emptyTitle: {
    marginTop: 16,
    color: "#999",
  },
  emptySubtitle: {
    color: "#bbb",
    marginTop: 8,
    textAlign: "center",
  },
  detailRow: {
    marginBottom: 12,
  },
  detailLabel: {
    color: "#666",
    fontWeight: "600",
  },
  detailValue: {
    color: "#333",
    marginTop: 4,
  },
  itemRow: {
    marginLeft: 12,
    marginBottom: 8,
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 16,
    textAlign: "center",
  },
  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 12,
  },
  supplierInfo: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  dialogDivider: {
    marginVertical: 12,
  },
});
