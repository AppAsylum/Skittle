// services/imageService.ts
import { supabase } from "../lib/supabase";
import RNFS from "react-native-fs";
import { Platform } from "react-native";
import { Buffer } from "buffer";

// ---- Types ----
export type UploadResult =
  | { success: true; data: string }
  | { success: false; msg: string };

// ---- File path generator ----
export const getFilePath = (folderName: string, ext: string) => {
  return `${folderName}/${Date.now()}.${ext}`;
};

// ---- Get image source (with default fallback) ----
export const getUserImageSrc = (imagePath: string | undefined) => {
  if (imagePath) {
    if (imagePath.startsWith("http")) {
      return { uri: imagePath };
    }
    const { data } = supabase.storage.from("uploads").getPublicUrl(imagePath);
    return { uri: data.publicUrl };
  }
  return require("../assets/images/defaultUser.png");
};

// ---- Get public URL from Supabase path ----
export const getPublicUrl = (filePath: string) => {
  const { data } = supabase.storage.from("uploads").getPublicUrl(filePath);
  return data.publicUrl;
};

// ---- Upload file to Supabase ----
export const uploadFile = async (
  folderName: string,
  fileUri: string,
  mimeType?: string, // pass from asset.type if available
  bucket: string = "uploads"
): Promise<UploadResult> => {
  try {
    console.log("Starting upload process...");
    console.log("Original fileUri:", fileUri);

    let decodedUri = decodeURIComponent(fileUri);
    let path = decodedUri;

    // Handle iOS photo library URIs
    if (Platform.OS === "ios" && decodedUri.startsWith("ph://")) {
      const destPath = `${RNFS.TemporaryDirectoryPath}/${Math.random()
        .toString(36)
        .substring(7)}.jpg`;
      await RNFS.copyAssetsFileIOS(decodedUri, destPath, 0, 0);
      path = destPath;
    }
    // Handle Android content URIs
    else if (Platform.OS === "android" && decodedUri.startsWith("content://")) {
      const destPath = `${RNFS.TemporaryDirectoryPath}/${Date.now()}.tmp`;
      await RNFS.copyFile(decodedUri, destPath);
      path = destPath;
    }
    // Handle file:// URIs
    else if (decodedUri.startsWith("file://")) {
      path = decodedUri.replace("file://", "");
    }

    // Verify file exists
    const fileExists = await RNFS.exists(path);
    if (!fileExists) {
      return { success: false, msg: `File not found at path: ${path}` };
    }

    // Get file extension from MIME type (default: jpg/mp4)
    const ext =
      mimeType?.split("/")[1] ||
      (mimeType?.startsWith("video/") ? "mp4" : "jpg");
    const fileName = getFilePath(folderName, ext);

    // Read file
    const base64 = await RNFS.readFile(path, "base64");
    if (!base64 || base64.length === 0) {
      return { success: false, msg: "File is empty or corrupted" };
    }

    // Convert to byte array
    const byteArray = Buffer.from(base64, "base64");

    // Upload to Supabase
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, byteArray, {
        contentType: mimeType || (ext === "mp4" ? "video/mp4" : "image/jpeg"),
        upsert: true,
        cacheControl: "3600",
      });

    if (error) {
      console.log("Supabase upload error:", error.message, error);
      return { success: false, msg: error.message };
    }

    console.log("Upload successful:", data);
    return { success: true, data: data!.path };
  } catch (err: any) {
    console.log("Upload error:", err);
    return { success: false, msg: err.message || "Could not upload media" };
  }
};
