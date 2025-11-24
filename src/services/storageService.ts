import { storage } from "../config/firebase";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

/**
 * Upload image to Firebase Storage
 * @param uid - User/Supplier ID
 * @param imageData - Image file data (base64 or blob)
 * @param fileName - Original file name
 * @returns Download URL of uploaded image
 */
export const uploadSupplierProfileImage = async (
  uid: string,
  imageUri: string,
  fileName: string
): Promise<string> => {
  try {
    // Convert URI to blob
    const response = await fetch(imageUri);
    const blob = await response.blob();

    // Create storage reference with path: supplier-profiles/{uid}/{timestamp}-{fileName}
    const timestamp = Date.now();
    const storagePath = `supplier-profiles/${uid}/${timestamp}-${fileName}`;
    const fileRef = ref(storage, storagePath);

    // Upload file
    await uploadBytes(fileRef, blob);

    // Get download URL
    const downloadURL = await getDownloadURL(fileRef);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading profile image:", error);
    throw error;
  }
};

/**
 * Delete image from Firebase Storage
 * @param imagePath - Full path to image in storage
 */
export const deleteSupplierProfileImage = async (
  imagePath: string
): Promise<void> => {
  try {
    const fileRef = ref(storage, imagePath);
    await deleteObject(fileRef);
  } catch (error) {
    console.error("Error deleting profile image:", error);
    throw error;
  }
};
