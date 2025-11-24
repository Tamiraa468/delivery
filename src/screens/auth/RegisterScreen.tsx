import React, { useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";
import { TextInput, Button, Text, RadioButton } from "react-native-paper";
import { useAuth, UserRole } from "../../context/AuthContext";

export default function RegisterScreen({ navigation }: any) {
  const [email, setEmail] = useState("newuser@example.com");
  const [password, setPassword] = useState("password");
  const [name, setName] = useState("New User");
  const [role, setRole] = useState<UserRole>("customer");
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    if (!email || !password || !name) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    try {
      console.log("[REGISTER] Starting registration...");
      await register(email, password, name, role);
      console.log("[REGISTER] Registration successful!");
      Alert.alert("Success", "Account created! You are now logged in.");
    } catch (error: any) {
      console.error("[REGISTER] Registration error:", error);
      const errorMessage = error.message || "Registration failed";
      Alert.alert("Registration Failed", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineLarge" style={styles.title}>
          Create Account
        </Text>
      </View>

      <View style={styles.form}>
        <TextInput
          label="Full Name"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
          editable={!isLoading}
        />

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

        <Text style={styles.label}>Select Role:</Text>
        <RadioButton.Group
          value={role}
          onValueChange={(value) => setRole(value as UserRole)}
        >
          <View style={styles.radioItem}>
            <RadioButton value="customer" />
            <Text>Customer (Order Products)</Text>
          </View>
          <View style={styles.radioItem}>
            <RadioButton value="supplier" />
            <Text>Supplier (Prepare Orders)</Text>
          </View>
          <View style={styles.radioItem}>
            <RadioButton value="courier" />
            <Text>Courier (Deliver Orders)</Text>
          </View>
        </RadioButton.Group>

        <Button
          mode="contained"
          onPress={handleRegister}
          loading={isLoading}
          disabled={isLoading}
          style={styles.button}
        >
          Register
        </Button>

        <TouchableOpacity
          disabled={isLoading}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.link}>Already have an account? Login</Text>
        </TouchableOpacity>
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
    fontWeight: "bold",
  },
  form: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    marginBottom: 12,
  },
  label: {
    fontWeight: "bold",
    marginTop: 12,
    marginBottom: 8,
  },
  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  button: {
    marginTop: 16,
    marginBottom: 12,
  },
  link: {
    textAlign: "center",
    color: "#2196F3",
    textDecorationLine: "underline",
  },
});
