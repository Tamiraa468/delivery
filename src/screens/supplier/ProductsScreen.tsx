import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Modal,
  FlatList,
  Alert,
} from "react-native";
import {
  Text,
  Button,
  Card,
  Divider,
  IconButton,
  FAB,
  TextInput,
  Portal,
  Dialog,
  ActivityIndicator,
} from "react-native-paper";
import { useAuth } from "../../context/AuthContext";
import {
  addProduct,
  updateProduct,
  deleteProduct,
  subscribeToSupplierProducts,
  SupplierProduct,
} from "../../services/productService";

export default function SupplierProductsScreen() {
  const { user } = useAuth();
  const [products, setProducts] = useState<SupplierProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<SupplierProduct | null>(
    null
  );
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    unit: "kg",
    emoji: "🍵",
  });

  // Subscribe to real-time product updates
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    const unsubscribe = subscribeToSupplierProducts(
      user.id,
      (updatedProducts) => {
        setProducts(updatedProducts);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const resetForm = () => {
    setFormData({ name: "", price: "", unit: "kg", emoji: "🍵" });
  };

  const handleAddProduct = async () => {
    if (!formData.name || !formData.price || !user) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setSubmitting(true);
    try {
      await addProduct(user.id, {
        name: formData.name,
        price: parseFloat(formData.price),
        unit: formData.unit,
        emoji: formData.emoji,
      });

      resetForm();
      setAddModalVisible(false);
      Alert.alert("Success", "Product added successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to add product");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProduct = async () => {
    if (!editingProduct || !formData.name || !formData.price) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setSubmitting(true);
    try {
      await updateProduct(editingProduct.id, {
        name: formData.name,
        price: parseFloat(formData.price),
        unit: formData.unit,
        emoji: formData.emoji,
      });

      resetForm();
      setEditingProduct(null);
      setEditModalVisible(false);
      Alert.alert("Success", "Product updated successfully");
    } catch (error) {
      Alert.alert("Error", "Failed to update product");
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    setDeleteProductId(productId);
    setDeleteConfirmVisible(true);
  };

  const confirmDelete = async () => {
    if (deleteProductId) {
      setSubmitting(true);
      try {
        await deleteProduct(deleteProductId);
        setDeleteConfirmVisible(false);
        setDeleteProductId(null);
        Alert.alert("Success", "Product deleted successfully");
      } catch (error) {
        Alert.alert("Error", "Failed to delete product");
        console.error(error);
      } finally {
        setSubmitting(false);
      }
    }
  };

  const openEditModal = (product: SupplierProduct) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      unit: product.unit,
      emoji: product.emoji,
    });
    setEditModalVisible(true);
  };

  const emojis = ["🍵", "☕", "🌿", "🫖", "🌼", "✨", "🍃", "🏺"];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={{ fontWeight: "700" }}>
          Products
        </Text>
        <Text variant="bodySmall" style={{ color: "#666" }}>
          {user?.name || "My Products"}
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 12 }}>Loading products...</Text>
        </View>
      ) : products.length === 0 ? (
        <View style={styles.emptyState}>
          <Text
            variant="headlineMedium"
            style={{ color: "#ccc", marginBottom: 8 }}
          >
            📦
          </Text>
          <Text variant="bodyMedium" style={{ color: "#666" }}>
            No products yet
          </Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Card style={styles.productCard}>
              <Card.Content>
                <View style={styles.productRow}>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyLarge" style={{ fontWeight: "600" }}>
                      {item.emoji} {item.name}
                    </Text>
                    <View style={styles.productDetails}>
                      <Text variant="bodySmall" style={{ color: "#666" }}>
                        ${item.price.toFixed(2)} / {item.unit}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.actionButtons}>
                    <IconButton
                      icon="pencil"
                      size={20}
                      onPress={() => openEditModal(item)}
                    />
                    <IconButton
                      icon="delete"
                      size={20}
                      iconColor="#FF6B6B"
                      onPress={() => handleDeleteProduct(item.id)}
                    />
                  </View>
                </View>
              </Card.Content>
            </Card>
          )}
        />
      )}

      {/* Add Product Modal */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setAddModalVisible(false);
          resetForm();
        }}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text variant="headlineSmall">Add Product</Text>
            <IconButton
              icon="close"
              size={24}
              onPress={() => {
                setAddModalVisible(false);
                resetForm();
              }}
            />
          </View>
          <ScrollView style={styles.modalContent}>
            {/* Emoji Selector */}
            <Text variant="labelMedium" style={{ marginBottom: 8 }}>
              Select Emoji
            </Text>
            <View style={styles.emojiGrid}>
              {emojis.map((emoji) => (
                <Button
                  key={emoji}
                  mode={formData.emoji === emoji ? "contained" : "outlined"}
                  onPress={() => setFormData({ ...formData, emoji })}
                  style={styles.emojiButton}
                >
                  {emoji}
                </Button>
              ))}
            </View>

            <TextInput
              label="Product Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Price ($)"
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
              mode="outlined"
              keyboardType="decimal-pad"
              style={styles.input}
            />

            <TextInput
              label="Unit (kg, pcs, etc)"
              value={formData.unit}
              onChangeText={(text) => setFormData({ ...formData, unit: text })}
              mode="outlined"
              style={styles.input}
            />

            <Button
              mode="contained"
              onPress={handleAddProduct}
              loading={submitting}
              disabled={submitting}
              style={styles.submitButton}
            >
              Add Product
            </Button>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Edit Product Modal */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setEditModalVisible(false);
          setEditingProduct(null);
          resetForm();
        }}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text variant="headlineSmall">Edit Product</Text>
            <IconButton
              icon="close"
              size={24}
              onPress={() => {
                setEditModalVisible(false);
                setEditingProduct(null);
                resetForm();
              }}
            />
          </View>
          <ScrollView style={styles.modalContent}>
            {/* Emoji Selector */}
            <Text variant="labelMedium" style={{ marginBottom: 8 }}>
              Select Emoji
            </Text>
            <View style={styles.emojiGrid}>
              {emojis.map((emoji) => (
                <Button
                  key={emoji}
                  mode={formData.emoji === emoji ? "contained" : "outlined"}
                  onPress={() => setFormData({ ...formData, emoji })}
                  style={styles.emojiButton}
                >
                  {emoji}
                </Button>
              ))}
            </View>

            <TextInput
              label="Product Name"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Price ($)"
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
              mode="outlined"
              keyboardType="decimal-pad"
              style={styles.input}
            />

            <TextInput
              label="Unit (kg, pcs, etc)"
              value={formData.unit}
              onChangeText={(text) => setFormData({ ...formData, unit: text })}
              mode="outlined"
              style={styles.input}
            />

            <Button
              mode="contained"
              onPress={handleEditProduct}
              loading={submitting}
              disabled={submitting}
              style={styles.submitButton}
            >
              Save Changes
            </Button>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <Portal>
        <Dialog
          visible={deleteConfirmVisible}
          onDismiss={() => setDeleteConfirmVisible(false)}
        >
          <Dialog.Title>Delete Product</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              Are you sure you want to delete this product?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteConfirmVisible(false)}>
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={confirmDelete}
              buttonColor="#FF6B6B"
            >
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* FAB to Add Product */}
      <FAB
        icon="plus"
        onPress={() => {
          resetForm();
          setAddModalVisible(true);
        }}
        style={styles.fab}
      />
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 12,
    paddingBottom: 80,
  },
  productCard: {
    marginBottom: 12,
    borderRadius: 12,
  },
  productRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  productDetails: {
    marginTop: 6,
  },
  actionButtons: {
    flexDirection: "row",
    marginRight: -8,
  },
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#FFD700",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalContent: {
    padding: 16,
  },
  input: {
    marginBottom: 12,
  },
  emojiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  emojiButton: {
    width: "22%",
    paddingVertical: 4,
  },
  submitButton: {
    marginTop: 16,
    paddingVertical: 6,
    backgroundColor: "#FFD700",
  },
});
