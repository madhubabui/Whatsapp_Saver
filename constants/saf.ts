import * as FileSystem from 'expo-file-system';

export type SavedSettings = {
  whatsappStatusesUri?: string; // content uri for the .Statuses directory
};

const SETTINGS_FILE = FileSystem.documentDirectory + 'settings.json';

export async function loadSettings(): Promise<SavedSettings> {
  try {
    const exists = await FileSystem.getInfoAsync(SETTINGS_FILE);
    if (!exists.exists) return {};
    const content = await FileSystem.readAsStringAsync(SETTINGS_FILE);
    return JSON.parse(content);
  } catch {
    return {};
  }
}

export async function saveSettings(settings: SavedSettings) {
  const content = JSON.stringify(settings);
  await FileSystem.writeAsStringAsync(SETTINGS_FILE, content);
}

export async function pickWhatsAppStatusesDir(): Promise<string | null> {
  // Ask the user to select the WhatsApp .Statuses folder using SAF
  const perm = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
  if (!perm.granted || !perm.directoryUri) return null;

  return perm.directoryUri;
}

export async function listStatusesFromUri(directoryUri: string): Promise<{ uri: string; name: string; mimeType: string | null; }[]> {
  const files = await FileSystem.StorageAccessFramework.readDirectoryAsync(directoryUri);
  // readDirectoryAsync returns file Uris (content://). We can derive names by splitting.
  return files.map((uri) => {
    const name = uri.split('/').pop() ?? uri;
    const mimeType = inferMimeType(name);
    return { uri, name, mimeType };
  });
}

function inferMimeType(name: string): string | null {
  const lower = name.toLowerCase();
  if (lower.endsWith('.mp4') || lower.endsWith('.3gp') || lower.endsWith('.mkv')) return 'video/mp4';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  return null;
}

export async function saveToGalleryFromContentUri(contentUri: string, suggestedName: string): Promise<string> {
  // Read file as base64 via SAF, write to cache, then create asset via MediaLibrary
  const base64 = await FileSystem.StorageAccessFramework.readAsStringAsync(contentUri, { encoding: FileSystem.EncodingType.Base64 });
  const cachePath = FileSystem.cacheDirectory + suggestedName;
  await FileSystem.writeAsStringAsync(cachePath, base64, { encoding: FileSystem.EncodingType.Base64 });

  const MediaLibrary = await import('expo-media-library');
  const asset = await MediaLibrary.createAssetAsync(cachePath);
  // Optionally add to album
  const albumName = 'WhatsApp Status Saver';
  let album = await MediaLibrary.getAlbumAsync(albumName);
  if (!album) {
    album = await MediaLibrary.createAlbumAsync(albumName, asset, false);
  } else {
    await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
  }

  return asset.uri;
}