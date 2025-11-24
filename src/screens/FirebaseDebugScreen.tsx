import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Alert } from "react-native";
import { Text, Button, Card, ActivityIndicator } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";

export default function FirebaseDebugScreen() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const runTests = async () => {
    setLoading(true);
    const results: any[] = [];

    try {
      // Test 1: Firebase Config
      try {
        console.log("[TEST] Testing Firebase config...");
        const firebaseModule = await import("../config/firebase");
        results.push({
          test: "Firebase Config",
          status: "✅ PASS",
          message: "Firebase initialized successfully",
        });
      } catch (error: any) {
        results.push({
          test: "Firebase Config",
          status: "❌ FAIL",
          message: error.message,
        });
      }

      // Test 2: Firebase Auth
      try {
        console.log("[TEST] Testing Firebase Auth...");
        const { auth } = await import("../config/firebase");
        results.push({
          test: "Firebase Auth",
          status: "✅ PASS",
          message: `Auth instance created for project`,
        });
      } catch (error: any) {
        results.push({
          test: "Firebase Auth",
          status: "❌ FAIL",
          message: error.message,
        });
      }

      // Test 3: Firestore Connection
      try {
        console.log("[TEST] Testing Firestore connection...");
        const { db } = await import("../config/firebase");
        const { collection, getDocs, limit, query } = await import(
          "firebase/firestore"
        );
        const q = query(collection(db, "users"), limit(1));
        await getDocs(q);
        results.push({
          test: "Firestore Connection",
          status: "✅ PASS",
          message: "Connected to Firestore",
        });
      } catch (error: any) {
        results.push({
          test: "Firestore Connection",
          status: "❌ FAIL",
          message: error.message,
        });
      }

      // Test 4: Firestore Write Permission
      try {
        console.log("[TEST] Testing Firestore write permission...");
        const { db, auth } = await import("../config/firebase");
        const { doc, setDoc, deleteDoc, Timestamp } = await import(
          "firebase/firestore"
        );
        const testDocId = "firestore-write-test-" + Date.now();
        const testData = {
          test: true,
          timestamp: Timestamp.now(),
          message: "Test write",
        };
        await setDoc(doc(db, "test", testDocId), testData);
        await deleteDoc(doc(db, "test", testDocId));
        results.push({
          test: "Firestore Write Permission",
          status: "✅ PASS",
          message: "Can write to Firestore",
        });
      } catch (error: any) {
        results.push({
          test: "Firestore Write Permission",
          status: "❌ FAIL",
          message:
            error.message || "Cannot write to Firestore (check security rules)",
        });
      }

      // Test 5: Environment Variables
      try {
        console.log("[TEST] Testing environment variables...");
        const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
        const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
        if (projectId && apiKey) {
          results.push({
            test: "Environment Variables",
            status: "✅ PASS",
            message: `Project: ${projectId}`,
          });
        } else {
          results.push({
            test: "Environment Variables",
            status: "❌ FAIL",
            message: "Missing Firebase env variables",
          });
        }
      } catch (error: any) {
        results.push({
          test: "Environment Variables",
          status: "❌ FAIL",
          message: error.message,
        });
      }

      setTestResults(results);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="bug" size={40} color="#6750a4" />
          <Text variant="headlineSmall" style={styles.title}>
            Firebase Debug Tests
          </Text>
        </View>

        {testResults.length === 0 ? (
          <View style={styles.emptyState}>
            <Text variant="bodyMedium" style={styles.emptyText}>
              Click "Run Tests" to diagnose Firebase connection
            </Text>
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            {testResults.map((result, index) => (
              <Card key={index} style={styles.resultCard}>
                <View style={styles.resultRow}>
                  <View style={styles.resultHeader}>
                    <Text variant="labelLarge" style={styles.testName}>
                      {result.test}
                    </Text>
                    <Text
                      style={[
                        styles.status,
                        result.status.includes("PASS")
                          ? styles.statusPass
                          : styles.statusFail,
                      ]}
                    >
                      {result.status}
                    </Text>
                  </View>
                  <Text variant="bodySmall" style={styles.message}>
                    {result.message}
                  </Text>
                </View>
              </Card>
            ))}
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={runTests}
            loading={loading}
            disabled={loading}
            buttonColor="#6750a4"
          >
            {loading ? "Running Tests..." : "Run Tests"}
          </Button>
        </View>

        <Card style={styles.infoCard}>
          <Text variant="labelLarge" style={styles.infoTitle}>
            🔧 Troubleshooting
          </Text>
          <View style={styles.infoContent}>
            <Text variant="bodySmall" style={styles.infoText}>
              • Check Firebase Console for security rules
            </Text>
            <Text variant="bodySmall" style={styles.infoText}>
              • Verify .env.local has all Firebase credentials
            </Text>
            <Text variant="bodySmall" style={styles.infoText}>
              • Check browser console (F12) for detailed errors
            </Text>
            <Text variant="bodySmall" style={styles.infoText}>
              • Rules should allow authenticated users to write
            </Text>
          </View>
        </Card>
      </View>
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
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    marginTop: 12,
    fontWeight: "700",
    color: "#333",
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    color: "#999",
    textAlign: "center",
  },
  resultsContainer: {
    marginBottom: 20,
  },
  resultCard: {
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  resultRow: {
    padding: 16,
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  testName: {
    fontWeight: "600",
    color: "#333",
    flex: 1,
  },
  status: {
    fontWeight: "700",
    fontSize: 12,
  },
  statusPass: {
    color: "#4caf50",
  },
  statusFail: {
    color: "#f44336",
  },
  message: {
    color: "#666",
    marginTop: 8,
    lineHeight: 18,
  },
  buttonContainer: {
    marginVertical: 16,
  },
  infoCard: {
    backgroundColor: "#fff3cd",
    padding: 16,
  },
  infoTitle: {
    color: "#856404",
    fontWeight: "700",
    marginBottom: 12,
  },
  infoContent: {
    marginTop: 8,
  },
  infoText: {
    color: "#856404",
    marginBottom: 8,
    lineHeight: 18,
  },
});
