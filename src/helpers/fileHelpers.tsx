import RNFS from "react-native-fs";
import { Asset } from "react-native-image-picker";

/**
 * Persist a picked file into the app's DocumentDirectoryPath
 * so it's not lost (fixes ENOENT errors).
 */
export const persistPickedFile = async (asset: Asset, isImage: boolean) => {
  if (!asset.uri) return null;

  // pick an extension
  const ext =
    asset.fileName?.split(".").pop() ||
    (isImage ? "jpg" : "mp4");

  const destPath = `${RNFS.DocumentDirectoryPath}/${Date.now()}.${ext}`;

  try {
    await RNFS.copyFile(
      asset.uri.replace("file://", ""), // strip prefix if present
      destPath
    );
    return "file://" + destPath;
  } catch (err) {
    console.log("persistPickedFile error:", err);
    return null;
  }
};
