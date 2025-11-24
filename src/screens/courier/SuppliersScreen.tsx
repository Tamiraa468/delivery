import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Text, Card, Avatar, Button } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import {
  subscribeToAllSuppliers,
  SupplierProfile,
} from "../../services/supplierService";

export default function CourierSuppliersScreen() {
  const [suppliers, setSuppliers] = useState<SupplierProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSupplier, setSelectedSupplier] =
    useState<SupplierProfile | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToAllSuppliers((data) => {
      setSuppliers(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading suppliers...</Text>
      </View>
    );
  }

  if (suppliers.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="storefront-outline" size={60} color="#ccc" />
        <Text style={styles.emptyText}>No suppliers available</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Ionicons name="storefront" size={40} color="#2196F3" />
        <Text variant="headlineSmall" style={styles.title}>
          Available Suppliers
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          {suppliers.length} supplier{suppliers.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {suppliers.map((supplier) => (
        <Card key={supplier.uid} style={styles.supplierCard}>
          <TouchableOpacity
            style={styles.cardContent}
            onPress={() => setSelectedSupplier(supplier)}
          >
            {/* Header with Logo/Avatar */}
            <View style={styles.cardHeader}>
              <Avatar.Icon
                size={50}
                icon="storefront"
                color="#fff"
                style={styles.avatar}
              />
              <View style={styles.supplierInfo}>
                <Text variant="titleMedium" style={styles.shopName}>
                  {supplier.shopName || "Shop Name"}
                </Text>
                <Text variant="labelSmall" style={styles.ownerName}>
                  Owner: {supplier.fullName || "N/A"}
                </Text>
              </View>
            </View>

            {/* Details */}
            <View style={styles.details}>
              <View style={styles.detailRow}>
                <Ionicons name="location" size={16} color="#666" />
                <Text variant="bodySmall" style={styles.detailText}>
                  {supplier.marketLocation || "Location not provided"}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="call" size={16} color="#666" />
                <Text variant="bodySmall" style={styles.detailText}>
                  {supplier.phoneNumber || "Phone not provided"}
                </Text>
              </View>

              {supplier.description && (
                <View style={styles.descriptionRow}>
                  <Text variant="bodySmall" style={styles.description}>
                    {supplier.description}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </Card>
      ))}

      {/* Supplier Details Modal */}
      {selectedSupplier && (
        <View style={styles.modalOverlay}>
          <Card style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text variant="headlineSmall" style={styles.modalTitle}>
                {selectedSupplier.shopName}
              </Text>
              <TouchableOpacity onPress={() => setSelectedSupplier(null)}>
                <Ionicons name="close-circle" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              {/* Shop Info */}
              <View style={styles.section}>
                <Text variant="labelLarge" style={styles.sectionTitle}>
                  Shop Information
                </Text>

                <View style={styles.infoRow}>
                  <Text variant="labelMedium" style={styles.label}>
                    Shop Name:
                  </Text>
                  <Text variant="bodyMedium">{selectedSupplier.shopName}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text variant="labelMedium" style={styles.label}>
                    Owner:
                  </Text>
                  <Text variant="bodyMedium">{selectedSupplier.fullName}</Text>
                </View>

                <View style={styles.infoRow}>
                  <Text variant="labelMedium" style={styles.label}>
                    Location:
                  </Text>
                  <Text variant="bodyMedium">
                    {selectedSupplier.marketLocation}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text variant="labelMedium" style={styles.label}>
                    Phone:
                  </Text>
                  <Text variant="bodyMedium" style={styles.phoneNumber}>
                    {selectedSupplier.phoneNumber}
                  </Text>
                </View>
              </View>

              {/* Description */}
              {selectedSupplier.description && (
                <View style={styles.section}>
                  <Text variant="labelLarge" style={styles.sectionTitle}>
                    Description
                  </Text>
                  <Text variant="bodySmall">
                    {selectedSupplier.description}
                  </Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalActions}>
              <Button
                mode="outlined"
                onPress={() => setSelectedSupplier(null)}
                style={styles.button}
              >
                Close
              </Button>
            </View>
          </Card>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 16,
    color: "#999",
    textAlign: "center",
  },
  emptyText: {
    marginTop: 16,
    color: "#999",
    textAlign: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
    paddingTop: 16,
  },
  title: {
    fontWeight: "700",
    marginTop: 12,
    color: "#333",
  },
  subtitle: {
    color: "#999",
    marginTop: 4,
  },
  supplierCard: {
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    marginRight: 12,
    backgroundColor: "#2196F3",
  },
  supplierInfo: {
    flex: 1,
  },
  shopName: {
    fontWeight: "700",
    color: "#333",
  },
  ownerName: {
    color: "#999",
    marginTop: 4,
  },
  details: {
    marginTop: 8,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 6,
  },
  detailText: {
    marginLeft: 8,
    color: "#666",
    flex: 1,
  },
  descriptionRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  description: {
    color: "#666",
    fontStyle: "italic",
    lineHeight: 18,
  },
  // Modal Styles
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxHeight: "80%",
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontWeight: "700",
    color: "#333",
    flex: 1,
  },
  modalContent: {
    padding: 16,
    maxHeight: "70%",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: "700",
    color: "#2196F3",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  label: {
    fontWeight: "600",
    color: "#666",
  },
  phoneNumber: {
    color: "#2196F3",
    fontWeight: "600",
  },
  modalActions: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  button: {
    minWidth: 100,
  },
});
