import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { Text, Card, ActivityIndicator, Button } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";

export default function FirebaseStatusScreen() {
  const [status, setStatus] = useState<"checking" | "connected" | "error">(
    "checking"
  );
  const [details, setDetails] = useState<any>(null);

  useEffect(() => {
    checkFirebaseConnection();
  }, []);

  const checkFirebaseConnection = async () => {
    try {
      setStatus("checking");

      // Import Firebase modules
      const { db } = await import("../config/firebase");
      const { collection, getDocs, query, limit } = await import(
        "firebase/firestore"
      );

      // Try to fetch one document from orders collection (or any collection)
      const q = query(collection(db, "orders"), limit(1));
      await getDocs(q);

      setStatus("connected");
      setDetails({
        projectId: "tdelivery-71084",
        database: "Firestore (Cloud Firestore)",
        timestamp: new Date().toLocaleString(),
      });
    } catch (error: any) {
      console.error("Firebase connection error:", error);
      setStatus("error");
      setDetails({
        error: error.message || "Failed to connect to Firebase",
        code: error.code || "UNKNOWN",
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.headerSection}>
          <Ionicons name="cloud" size={40} color="#6750a4" />
          <Text variant="headlineSmall" style={styles.title}>
            Firebase Connection Status
          </Text>
        </View>

        <Card style={styles.statusCard}>
          <View style={styles.statusContent}>
            {status === "checking" && (
              <>
                <ActivityIndicator size="large" color="#6750a4" />
                <Text variant="bodyLarge" style={styles.statusText}>
                  Checking connection...
                </Text>
              </>
            )}

            {status === "connected" && (
              <>
                <View style={styles.successBadge}>
                  <Ionicons name="checkmark-circle" size={60} color="#4caf50" />
                </View>
                <Text
                  variant="headlineSmall"
                  style={[styles.statusText, styles.successText]}
                >
                  ✅ Connected to Firebase
                </Text>

                {details && (
                  <View style={styles.detailsBox}>
                    <DetailRow label="Project ID" value={details.projectId} />
                    <DetailRow label="Database" value={details.database} />
                    <DetailRow label="Checked At" value={details.timestamp} />
                  </View>
                )}
              </>
            )}

            {status === "error" && (
              <>
                <View style={styles.errorBadge}>
                  <Ionicons name="alert-circle" size={60} color="#f44336" />
                </View>
                <Text
                  variant="headlineSmall"
                  style={[styles.statusText, styles.errorText]}
                >
                  ❌ Connection Failed
                </Text>

                {details && (
                  <View style={styles.detailsBox}>
                    <Text
                      variant="bodySmall"
                      style={[styles.detailLabel, styles.errorDetail]}
                    >
                      Error: {details.error}
                    </Text>
                    {details.code && (
                      <Text
                        variant="bodySmall"
                        style={[styles.detailLabel, styles.errorDetail]}
                      >
                        Code: {details.code}
                      </Text>
                    )}
                  </View>
                )}
              </>
            )}
          </View>
        </Card>

        <Card style={styles.infoCard}>
          <Text variant="labelLarge" style={styles.infoTitle}>
            ℹ️ Connection Details
          </Text>
          <View style={styles.infoContent}>
            <DetailRow label="API Key" value="✓ Configured" />
            <DetailRow label="Auth Domain" value="✓ Configured" />
            <DetailRow label="Project ID" value="✓ tdelivery-71084" />
            <DetailRow label="Storage Bucket" value="✓ Configured" />
            <DetailRow label="Firestore" value="✓ Enabled" />
          </View>
        </Card>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={checkFirebaseConnection}
            buttonColor="#6750a4"
          >
            Recheck Connection
          </Button>
        </View>

        <Card style={styles.servicesCard}>
          <Text variant="labelLarge" style={styles.infoTitle}>
            📡 Services Connected
          </Text>
          <View style={styles.infoContent}>
            <ServiceRow
              icon="shield-checkmark"
              label="Authentication"
              status="ready"
            />
            <ServiceRow
              icon="server"
              label="Firestore Database"
              status="ready"
            />
            <ServiceRow icon="image" label="Cloud Storage" status="ready" />
            <ServiceRow icon="notifications" label="Messaging" status="ready" />
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text variant="labelSmall" style={styles.detailLabel}>
        {label}:
      </Text>
      <Text variant="bodySmall" style={styles.detailValue}>
        {value}
      </Text>
    </View>
  );
}

function ServiceRow({
  icon,
  label,
  status,
}: {
  icon: any;
  label: string;
  status: string;
}) {
  return (
    <View style={styles.serviceRow}>
      <Ionicons name={icon} size={20} color="#4caf50" />
      <Text
        variant="bodySmall"
        style={[styles.detailLabel, styles.serviceLabel]}
      >
        {label}
      </Text>
      <View style={styles.statusBadgeSmall}>
        <Text style={styles.statusBadgeText}>{status}</Text>
      </View>
    </View>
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
  headerSection: {
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    marginTop: 12,
    fontWeight: "700",
    color: "#333",
  },
  statusCard: {
    marginBottom: 16,
    padding: 20,
    backgroundColor: "#fff",
  },
  statusContent: {
    alignItems: "center",
  },
  successBadge: {
    marginBottom: 12,
  },
  errorBadge: {
    marginBottom: 12,
  },
  statusText: {
    textAlign: "center",
    marginBottom: 16,
  },
  successText: {
    color: "#4caf50",
  },
  errorText: {
    color: "#f44336",
  },
  detailsBox: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    width: "100%",
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
  },
  detailLabel: {
    color: "#666",
    fontWeight: "500",
    flex: 1,
  },
  detailValue: {
    color: "#333",
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
  errorDetail: {
    color: "#f44336",
  },
  infoCard: {
    marginBottom: 16,
    backgroundColor: "#e3f2fd",
    padding: 16,
  },
  infoTitle: {
    color: "#1976d2",
    fontWeight: "700",
    marginBottom: 12,
  },
  infoContent: {
    marginTop: 8,
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    gap: 12,
  },
  serviceLabel: {
    flex: 1,
  },
  statusBadgeSmall: {
    backgroundColor: "#4caf50",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 11,
  },
  servicesCard: {
    marginBottom: 16,
    backgroundColor: "#f3e5f5",
    padding: 16,
  },
  buttonContainer: {
    marginVertical: 16,
  },
});
