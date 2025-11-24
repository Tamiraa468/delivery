import React, { useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  TextInput,
  Button,
  Dialog,
  Portal,
  Text,
  Chip,
} from "react-native-paper";
import { useAuth } from "../../context/AuthContext";
import { createOrder, B2BOrder } from "../../services/orderService";
import { Ionicons } from "@expo/vector-icons";

export default function CustomerPostScreen() {
  const { user } = useAuth();

  const [requirementText, setRequirementText] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [dialogTitle, setDialogTitle] = useState("");
  const [isError, setIsError] = useState(false);

  // Validate inputs
  const isFormValid =
    requirementText.trim().length > 0 && deliveryAddress.trim().length > 0;

  // Show error dialog
  const showErrorDialog = (title: string, message: string) => {
    setDialogTitle(title);
    setDialogMessage(message);
    setIsError(true);
    setShowDialog(true);
  };

  // Show success dialog
  const showSuccessDialog = (title: string, message: string) => {
    setDialogTitle(title);
    setDialogMessage(message);
    setIsError(false);
    setShowDialog(true);
  };

  // Handle post order
  const handlePostOrder = async () => {
    if (!user?.id) {
      showErrorDialog("Error", "User not authenticated");
      return;
    }

    if (!isFormValid) {
      showErrorDialog("Validation Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      // Create order from requirement text
      const order: Omit<B2BOrder, "id" | "createdAt" | "updatedAt"> = {
        customerId: user.id,
        supplierId: "", // Will be assigned by supplier
        courierId: "", // Will be assigned by courier
        items: [
          {
            productId: "MANUAL_REQUEST",
            productName: "Custom Request",
            quantity: 1,
            unit: "set",
            price: 0,
            subtotal: 0,
          },
        ],
        total: 0,
        status: "new",
        paymentStatus: "pending",
        pickupLocation: {
          address: "To be determined by supplier",
        },
        deliveryLocation: {
          address: deliveryAddress,
        },
        notes: requirementText,
      };

      const orderId = await createOrder(order);

      // Clear form
      setRequirementText("");
      setDeliveryAddress("");

      showSuccessDialog(
        "Success",
        `Order posted successfully! Order ID: ${orderId.substring(0, 8)}`
      );

      // Reset dialog after 2 seconds
      setTimeout(() => {
        setShowDialog(false);
      }, 2000);
    } catch (error) {
      console.error("Error posting order:", error);
      showErrorDialog("Error", "Failed to post order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Please log in to post an order</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Header */}
      <View style={styles.headerSection}>
        <Ionicons name="add-circle" size={40} color="#6750a4" />
        <Text variant="headlineSmall" style={styles.headerTitle}>
          Post Order Request
        </Text>
        <Text variant="bodySmall" style={styles.headerSubtitle}>
          Tell suppliers what you need. Suppliers will respond with quotes.
        </Text>
      </View>

      {/* Form Section */}
      <View style={styles.formSection}>
        {/* What do you need? */}
        <View style={styles.inputGroup}>
          <Text variant="labelLarge" style={styles.label}>
            What do you need? *
          </Text>
          <TextInput
            label="e.g., 50kg green tea, 25kg black tea, etc."
            value={requirementText}
            onChangeText={setRequirementText}
            placeholder="Describe your tea requirements in detail"
            mode="outlined"
            multiline
            numberOfLines={6}
            style={[styles.input, styles.textAreaInput]}
            editable={!loading}
            placeholderTextColor="#999"
          />
          <Text variant="bodySmall" style={styles.characterCount}>
            {requirementText.length} characters
          </Text>
        </View>

        {/* Delivery Address */}
        <View style={styles.inputGroup}>
          <Text variant="labelLarge" style={styles.label}>
            Delivery Address *
          </Text>
          <TextInput
            label="Where should suppliers deliver?"
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
            placeholder="Enter your delivery address"
            mode="outlined"
            multiline
            numberOfLines={3}
            style={styles.input}
            editable={!loading}
            placeholderTextColor="#999"
          />
        </View>

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Ionicons
            name="information-circle"
            size={20}
            color="#1976d2"
            style={styles.infoIcon}
          />
          <View style={styles.infoContent}>
            <Text variant="labelMedium" style={styles.infoTitle}>
              How it works:
            </Text>
            <Text variant="bodySmall" style={styles.infoText}>
              1. Post your requirement{"\n"}
              2. Suppliers will send you quotes{"\n"}
              3. Accept the best offer{"\n"}
              4. Order is assigned to a courier
            </Text>
          </View>
        </View>

        {/* Quick Tags */}
        <View style={styles.tagsSection}>
          <Text variant="labelMedium" style={styles.tagsLabel}>
            Quick examples:
          </Text>
          <View style={styles.tagsContainer}>
            <Chip
              style={styles.chip}
              onPress={() =>
                setRequirementText(
                  "50kg green tea (loose leaf), 25kg black tea (loose leaf)"
                )
              }
            >
              Tea Mix
            </Chip>
            <Chip
              style={styles.chip}
              onPress={() =>
                setRequirementText("100kg organic green tea, certified organic")
              }
            >
              Organic Green
            </Chip>
            <Chip
              style={styles.chip}
              onPress={() =>
                setRequirementText(
                  "50kg herbal tea mix (chamomile, peppermint)"
                )
              }
            >
              Herbal Mix
            </Chip>
          </View>
        </View>
      </View>

      {/* Post Order Button */}
      <View style={styles.buttonSection}>
        <Button
          mode="contained"
          onPress={handlePostOrder}
          loading={loading}
          disabled={loading || !isFormValid}
          style={styles.postButton}
          buttonColor="#6750a4"
          icon="send"
        >
          {loading ? "Posting Order..." : "Post Order"}
        </Button>

        {!isFormValid && (
          <Text variant="bodySmall" style={styles.validationText}>
            Please fill in all required fields
          </Text>
        )}
      </View>

      {/* Dialog for Messages */}
      <Portal>
        <Dialog visible={showDialog} onDismiss={() => setShowDialog(false)}>
          <Dialog.Title>{dialogTitle}</Dialog.Title>
          <Dialog.Content>
            <Text>{dialogMessage}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDialog(false)}>Close</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  contentContainer: {
    paddingBottom: 40,
  },
  headerSection: {
    backgroundColor: "#fff",
    padding: 24,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    marginTop: 12,
    fontWeight: "700",
    color: "#333",
  },
  headerSubtitle: {
    marginTop: 8,
    color: "#666",
    textAlign: "center",
  },
  formSection: {
    backgroundColor: "#fff",
    padding: 20,
    marginTop: 16,
    marginHorizontal: 12,
    borderRadius: 12,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    marginBottom: 8,
    color: "#333",
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#fff",
    marginBottom: 8,
  },
  textAreaInput: {
    height: 120,
    textAlignVertical: "top",
  },
  characterCount: {
    color: "#999",
    textAlign: "right",
    marginTop: 4,
  },
  infoBox: {
    backgroundColor: "#e3f2fd",
    borderLeftWidth: 4,
    borderLeftColor: "#1976d2",
    padding: 16,
    borderRadius: 8,
    flexDirection: "row",
    marginBottom: 20,
  },
  infoIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontWeight: "600",
    color: "#1565c0",
    marginBottom: 4,
  },
  infoText: {
    color: "#0d47a1",
    lineHeight: 18,
  },
  tagsSection: {
    marginBottom: 16,
  },
  tagsLabel: {
    marginBottom: 12,
    color: "#333",
    fontWeight: "600",
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    marginBottom: 8,
    backgroundColor: "#e8eaf6",
  },
  buttonSection: {
    paddingHorizontal: 12,
    marginTop: 16,
  },
  postButton: {
    padding: 8,
  },
  validationText: {
    color: "#d32f2f",
    marginTop: 12,
    textAlign: "center",
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 16,
    textAlign: "center",
  },
});
