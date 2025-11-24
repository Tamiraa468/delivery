import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";
import { TextInput, Button, Text } from "react-native-paper";
import { useAuth } from "../../context/AuthContext";
import { MOCK_USERS } from "../../data/mockData";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("customer@example.com");
  const [password, setPassword] = useState("password");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
    } catch (error: any) {
      Alert.alert("Login Failed", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineLarge" style={styles.title}>
          Цайны Газар Хүргэлт
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Delivery System
        </Text>
      </View>

      <View style={styles.form}>
        <TextInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          mode="outlined"
          style={styles.input}
          editable={!isLoading}
        />

        <TextInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          mode="outlined"
          style={styles.input}
          editable={!isLoading}
        />

        <Button
          mode="contained"
          onPress={handleLogin}
          loading={isLoading}
          disabled={isLoading}
          style={styles.button}
        >
          Login
        </Button>

        <TouchableOpacity
          disabled={isLoading}
          onPress={() => navigation.navigate("Register")}
        >
          <Text style={styles.link}>Don't have an account? Register</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.demo}>
        <Text variant="bodySmall" style={styles.demoTitle}>
          Test Accounts:
        </Text>
        {MOCK_USERS.map((user) => (
          <View key={user.id} style={styles.demoItem}>
            <Text variant="bodySmall">
              {user.role}: {user.email}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    justifyContent: "center",
    backgroundColor: "#f5f5f5",
  },
  header: {
    marginBottom: 32,
    alignItems: "center",
  },
  title: {
    marginBottom: 8,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#666",
  },
  form: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    marginBottom: 12,
  },
  button: {
    marginTop: 8,
    marginBottom: 12,
  },
  link: {
    textAlign: "center",
    color: "#2196F3",
    textDecorationLine: "underline",
  },
  demo: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#FFC107",
  },
  demoTitle: {
    fontWeight: "bold",
    marginBottom: 8,
  },
  demoItem: {
    paddingVertical: 4,
  },
});
