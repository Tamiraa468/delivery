import React, { useState } from "react";
import { View, StyleSheet, ScrollView, SafeAreaView } from "react-native";
import {
  Text,
  Button,
  Card,
  Divider,
  IconButton,
  Avatar,
  Dialog,
  Portal,
} from "react-native-paper";
import { useAuth } from "../../context/AuthContext";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [visible, setVisible] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleLogout = () => {
    setVisible(true);
  };

  const confirmLogout = async () => {
    try {
      await logout();
      setVisible(false);
    } catch (error: any) {
      console.error("Logout failed:", error);
      setLogoutError(error.message || "Failed to logout. Please try again.");
    }
  };

  const dismissDialog = () => {
    setVisible(false);
    setLogoutError(null);
  };

  const getRoleLabel = (role: string) => {
    const roleMap: { [key: string]: string } = {
      customer: "🛍️ Customer",
      supplier: "📦 Supplier",
      courier: "🚚 Courier",
    };
    return roleMap[role] || role;
  };

  const getRoleColor = (role: string) => {
    const colorMap: { [key: string]: string } = {
      customer: "#1E88E5",
      supplier: "#43A047",
      courier: "#FB8C00",
    };
    return colorMap[role] || "#999";
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Header */}
        <View style={styles.headerCard}>
          <View style={styles.avatarSection}>
            <Avatar.Text
              size={80}
              label={user?.email?.[0].toUpperCase() || "U"}
              style={{ backgroundColor: getRoleColor(user?.role || "") }}
            />
            <View style={styles.userInfo}>
              <Text variant="headlineSmall" style={styles.userName}>
                {user?.email?.split("@")[0] || "User"}
              </Text>
              <Text
                variant="bodyMedium"
                style={{
                  color: getRoleColor(user?.role || ""),
                  fontWeight: "600",
                }}
              >
                {getRoleLabel(user?.role || "")}
              </Text>
            </View>
          </View>
        </View>

        {/* Account Details */}
        <Card style={styles.card}>
          <Card.Title title="Account Information" />
          <Divider />
          <Card.Content style={styles.cardContent}>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                Email
              </Text>
              <Text variant="bodyMedium" style={styles.value}>
                {user?.email}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                Account Type
              </Text>
              <Text
                variant="bodyMedium"
                style={[
                  styles.value,
                  { color: getRoleColor(user?.role || "") },
                ]}
              >
                {getRoleLabel(user?.role || "")}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                User ID
              </Text>
              <Text variant="bodyMedium" style={styles.value}>
                {user?.id}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* App Info */}
        <Card style={styles.card}>
          <Card.Title title="App Information" />
          <Divider />
          <Card.Content style={styles.cardContent}>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                App Name
              </Text>
              <Text variant="bodyMedium" style={styles.value}>
                Цайны Газар Хүргэлт
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                Version
              </Text>
              <Text variant="bodyMedium" style={styles.value}>
                1.0.0
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                Last Updated
              </Text>
              <Text variant="bodyMedium" style={styles.value}>
                Oct 26, 2025
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Settings Section */}
        <Card style={styles.card}>
          <Card.Title title="Settings" />
          <Divider />
          <Card.Content style={styles.cardContent}>
            <View style={styles.settingRow}>
              <View>
                <Text variant="bodyMedium">Notifications</Text>
                <Text variant="bodySmall" style={styles.settingDesc}>
                  Enabled
                </Text>
              </View>
              <IconButton icon="bell-outline" size={24} />
            </View>
            <View style={styles.settingRow}>
              <View>
                <Text variant="bodyMedium">Dark Mode</Text>
                <Text variant="bodySmall" style={styles.settingDesc}>
                  Disabled
                </Text>
              </View>
              <IconButton icon="moon-outline" size={24} />
            </View>
          </Card.Content>
        </Card>

        {/* Logout Dialog */}
        <Portal>
          <Dialog visible={visible} onDismiss={dismissDialog}>
            <Dialog.Title>Logout</Dialog.Title>
            <Dialog.Content>
              <Text variant="bodyMedium">Are you sure you want to logout?</Text>
              {logoutError && (
                <Text
                  variant="bodySmall"
                  style={{ color: "#FF6B6B", marginTop: 8 }}
                >
                  ⚠️ {logoutError}
                </Text>
              )}
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={dismissDialog}>Cancel</Button>
              <Button
                mode="contained"
                onPress={confirmLogout}
                buttonColor="#FF6B6B"
              >
                Logout
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>

        <View style={styles.footer}>
          <Text variant="bodySmall" style={styles.footerText}>
            © 2025 Цайны Газар Хүргэлт. All rights reserved.
          </Text>
        </View>
      </ScrollView>

      {/* Logout Button - Fixed at Bottom */}
      <Button
        mode="contained"
        onPress={handleLogout}
        style={styles.logoutButton}
        labelStyle={styles.logoutLabel}
        icon="logout"
      >
        Logout
      </Button>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 32,
  },
  headerCard: {
    marginHorizontal: 12,
    marginBottom: 16,
    paddingVertical: 16,
  },
  avatarSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  userInfo: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontWeight: "700",
    marginBottom: 4,
  },
  card: {
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 12,
  },
  cardContent: {
    paddingVertical: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  label: {
    color: "#666",
    fontWeight: "500",
  },
  value: {
    fontWeight: "600",
    color: "#333",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  settingDesc: {
    color: "#999",
    marginTop: 4,
  },
  logoutButton: {
    marginHorizontal: 12,
    marginVertical: 12,
    paddingVertical: 8,
    backgroundColor: "#FF6B6B",
  },
  logoutLabel: {
    color: "#FFF",
    fontWeight: "700",
  },
  footer: {
    alignItems: "center",
    marginTop: 32,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    marginHorizontal: 12,
  },
  footerText: {
    color: "#999",
    textAlign: "center",
  },
});
