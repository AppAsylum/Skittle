import { Alert } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

// Opens the camera or photo library and resolves to the picked file's URI.
export const pickPhoto = async (
  source: 'library' | 'camera',
): Promise<string | null> => {
  const opts = {
    mediaType: 'photo' as const,
    quality: 0.8 as const,
    maxWidth: 1400,
    maxHeight: 1400,
  };
  try {
    const res =
      source === 'camera'
        ? await launchCamera(opts)
        : await launchImageLibrary(opts);
    if (res.didCancel) {
      return null;
    }
    if (res.errorCode) {
      Alert.alert(
        'Couldn’t open photos',
        res.errorCode === 'camera_unavailable'
          ? 'The camera isn’t available.'
          : 'Allow Skittle to use your photos in Settings, then try again.',
      );
      return null;
    }
    return res.assets?.[0]?.uri ?? null;
  } catch {
    return null;
  }
};
