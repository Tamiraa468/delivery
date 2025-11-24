import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Platform,
} from "react-native";
import { TextInput, Button, Dialog, Portal, Text } from "react-native-paper";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../../context/AuthContext";
import {
  getSupplierProfile,
  updateSupplierProfile,
  initializeSupplierProfile,
  SupplierProfile,
} from "../../services/supplierService";
import { uploadSupplierProfileImage } from "../../services/storageService";
import { Ionicons } from "@expo/vector-icons";

export default function SupplierProfileScreen() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Omit<
    SupplierProfile,
    "createdAt" | "updatedAt"
  > | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [dialogTitle, setDialogTitle] = useState("");
  const [isError, setIsError] = useState(false);

  const [fullName, setFullName] = useState("");
  const [shopName, setShopName] = useState("");
  const [marketLocation, setMarketLocation] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [description, setDescription] = useState("");
  const [profileImage, setProfileImage] = useState<string | undefined>();
  const [localImageUri, setLocalImageUri] = useState<string | undefined>();

  // Load supplier profile on mount
  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        const existingProfile = await getSupplierProfile(user.id);

        if (existingProfile) {
          setProfile(existingProfile);
          setFullName(existingProfile.fullName);
          setShopName(existingProfile.shopName);
          setMarketLocation(existingProfile.marketLocation);
          setPhoneNumber(existingProfile.phoneNumber);
          setDescription(existingProfile.description);
          setProfileImage(existingProfile.profileImage);
        } else {
          // Initialize empty profile
          await initializeSupplierProfile(user.id, user.email);
          setProfile({
            uid: user.id,
            fullName: "",
            shopName: "",
            marketLocation: "",
            phoneNumber: "",
            description: "",
            profileImage: "",
          });
        }
      } catch (error) {
        console.error("Error loading profile:", error);
        showErrorDialog("Error", "Failed to load supplier profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user?.id]);

  // Pick image from gallery
  const pickImage = async () => {
    try {
      if (Platform.OS !== "web") {
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permission Denied",
            "We need camera roll permissions to upload images"
          );
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setLocalImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      showErrorDialog("Error", "Failed to pick image");
    }
  };

  // Take photo with camera
  const takePhoto = async () => {
    try {
      if (Platform.OS !== "web") {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permission Denied",
            "We need camera permissions to take photos"
          );
          return;
        }
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setLocalImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      showErrorDialog("Error", "Failed to take photo");
    }
  };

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

  // Save profile to Firestore
  const handleSaveProfile = async () => {
    if (!user?.id) {
      showErrorDialog("Error", "User not authenticated");
      return;
    }

    if (!fullName.trim() || !shopName.trim()) {
      showErrorDialog("Validation Error", "Please fill in all required fields");
      return;
    }

    setSaving(true);

    try {
      let uploadedImageUrl = profileImage;

      // Upload new image if selected
      if (localImageUri) {
        const fileName = localImageUri.split("/").pop() || "profile-image.jpg";
        uploadedImageUrl = await uploadSupplierProfileImage(
          user.id,
          localImageUri,
          fileName
        );
      }

      // Update profile in Firestore
      await updateSupplierProfile(user.id, {
        fullName,
        shopName,
        marketLocation,
        phoneNumber,
        description,
        profileImage: uploadedImageUrl,
      });

      // Update local state
      setProfileImage(uploadedImageUrl);
      setLocalImageUri(undefined);

      showSuccessDialog("Success", "Supplier profile saved successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);
      showErrorDialog("Error", "Failed to save supplier profile");
    } finally {
  const displayImage = localImageUri || profileImage;

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6750a4" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Please log in to view your profile</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Profile Image Section */}
      <View style={styles.imageSection}>
        {displayImage ? (
          <Image
            source={{ uri: displayImage }}
            style={styles.profileImage}
            onError={() => console.log("Image failed to load")}
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons name="person-circle" size={80} color="#ccc" />
          </View>
        )}

        <View style={styles.imageButtonsContainer}>
          <TouchableOpacity
            style={styles.imageButton}
            onPress={pickImage}
            disabled={saving}
          >
            <Ionicons name="image" size={20} color="#fff" />
            <Text style={styles.imageButtonText}>Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.imageButton}
            onPress={takePhoto}
            disabled={saving}
          >
            <Ionicons name="camera" size={20} color="#fff" />
            <Text style={styles.imageButtonText}>Camera</Text>
          </TouchableOpacity>
        </View>

        {localImageUri && (
          <Text style={styles.imageChangeNote}>
            Image selected - tap "Save Changes" to upload
          </Text>
        )}
      </View>

      {/* Form Fields */}
      <View style={styles.formSection}>
        <TextInput
          label="Full Name *"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Enter your full name"
          mode="outlined"
          style={styles.input}
          editable={!saving}
        />

        <TextInput
          label="Shop Name *"
          value={shopName}
          onChangeText={setShopName}
          placeholder="Enter your shop name"
          mode="outlined"
          style={styles.input}
          editable={!saving}
        />

        <TextInput
          label="Market Location"
          value={marketLocation}
          onChangeText={setMarketLocation}
          placeholder="e.g., Central Market, Stall #42"
          mode="outlined"
          style={styles.input}
          editable={!saving}
        />

        <TextInput
          label="Phone Number"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          placeholder="e.g., +1 (555) 123-4567"
          mode="outlined"
          keyboardType="phone-pad"
          style={styles.input}
          editable={!saving}
        />

        <TextInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Tell customers about your tea shop..."
          mode="outlined"
          multiline
          numberOfLines={4}
          style={[styles.input, styles.descriptionInput]}
          editable={!saving}
        />
      </View>

      {/* Save Button */}
      <View style={styles.buttonSection}>
        <Button
          mode="contained"
          onPress={handleSaveProfile}
          loading={saving}
          disabled={saving}
          style={styles.saveButton}
          buttonColor="#6750a4"
        >
          {saving ? "Saving Changes..." : "Save Changes"}
        </Button>
      </View>

      {/* Dialog for Messages */}
      <Portal>
        <Dialog visible={showDialog} onDismiss={() => setShowDialog(false)}>
          <Dialog.Title>{dialogTitle}</Dialog.Title>
          <Dialog.Content>
            <Text>{dialogMessage}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDialog(false)}>OK</Button>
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
  imageSection: {
    backgroundColor: "#fff",
    padding: 20,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: "#6750a4",
  },
  placeholderImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 3,
    borderColor: "#e0e0e0",
  },
  imageButtonsContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  imageButton: {
    flexDirection: "row",
    backgroundColor: "#6750a4",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    gap: 8,
  },
  imageButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  imageChangeNote: {
    color: "#ff9800",
    fontSize: 12,
    marginTop: 8,
    fontStyle: "italic",
  },
  formSection: {
    backgroundColor: "#fff",
    padding: 20,
    marginTop: 10,
  },
  input: {
    marginBottom: 16,
    backgroundColor: "#fff",
  },
  descriptionInput: {
    height: 100,
    textAlignVertical: "top",
  },
  buttonSection: {
    padding: 20,
    paddingTop: 10,
  },
  saveButton: {
    padding: 6,
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 16,
    textAlign: "center",
  },
});
