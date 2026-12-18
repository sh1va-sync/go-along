import {
  launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode,
} from 'expo-image-picker';
import { Platform } from 'react-native';

const limit = 5 * 1024 * 1024;
const types = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function pickPhoto() {
  // Launch directly in the press handler so browsers retain user activation.
  const result = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    preferredAssetRepresentationMode: UIImagePickerPreferredAssetRepresentationMode.Compatible,
  });
  if (result.canceled) return;
  const [asset] = result.assets;
  if (!asset) throw new Error('Choose a photo to continue.');
  const size = asset.file?.size ?? asset.fileSize;
  if (size !== undefined && size > limit) throw new Error('Choose a photo smaller than 5 MiB.');
  const type = asset.file?.type || asset.mimeType;
  if (!type || !types.has(type)) throw new Error('Choose a JPEG, PNG, or WebP photo.');
  const form = new FormData();
  if (Platform.OS === 'web') {
    if (!asset.file) throw new Error('Your browser could not read this photo.');
    form.append('photo', asset.file);
  } else {
    // React Native accepts a URI-backed multipart part.
    form.append('photo', { uri: asset.uri, type, name: 'photo.' + type.split('/')[1] } as unknown as Blob);
  }
  return form;
}
