import React, { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { StatusGrid, type MediaItem } from '@/components/StatusGrid';
import { MediaPreview } from '@/components/MediaPreview';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

export default function SavedScreen() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<MediaItem | null>(null);

  useEffect(() => {
    (async () => {
      await refresh();
    })();
  }, []);

  async function refresh() {
    try {
      const album = await MediaLibrary.getAlbumAsync('WhatsApp Status Saver');
      if (!album) {
        setItems([]);
        return;
      }
      const { assets } = await MediaLibrary.getAssetsAsync({
        album,
        mediaType: ['photo', 'video'],
        sortBy: MediaLibrary.SortBy.creationTime,
      });
      setItems(
        assets.map((a) => ({
          uri: a.uri,
          name: a.filename ?? 'media',
          mimeType: a.mediaType === 'video' ? 'video/mp4' : 'image/jpeg',
        }))
      );
    } catch (e) {
      Alert.alert('Error', 'Failed to list saved items.');
    }
  }

  const headerImage = useMemo(
    () => (
      <View style={styles.headerIcon}>
        <IconSymbol size={128} color="#ffffff" name="tray.and.arrow.down.fill" />
      </View>
    ),
    []
  );

  const onPressItem = (item: MediaItem) => setPreview(item);
  const onToggleSelect = (item: MediaItem) => {
    const next = new Set(selected);
    if (next.has(item.uri)) next.delete(item.uri);
    else next.add(item.uri);
    setSelected(next);
  };

  async function shareItem(item: MediaItem) {
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('Sharing not available', 'System sharing is not available on this device.');
        return;
      }
      await Sharing.shareAsync(item.uri);
    } catch {
      Alert.alert('Error', 'Failed to share item.');
    }
  }

  async function deleteSelected() {
    if (!selected.size) return;
    try {
      const album = await MediaLibrary.getAlbumAsync('WhatsApp Status Saver');
      if (!album) return;
      const { assets } = await MediaLibrary.getAssetsAsync({ album });
      const toDelete = assets.filter((a) => selected.has(a.uri)).map((a) => a.id);
      await MediaLibrary.deleteAssetsAsync(toDelete);
      setSelected(new Set());
      await refresh();
      Alert.alert('Deleted', 'Selected items deleted.');
    } catch {
      Alert.alert('Error', 'Failed to delete selected items.');
    }
  }

  return (
    <ParallaxScrollView headerBackgroundColor={{ light: '#128C7E', dark: '#0B1E1B' }} headerImage={headerImage}>
      <ThemedView style={styles.toolbar}>
        <ThemedText type="title">Saved</ThemedText>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, !selected.size && styles.buttonDisabled]}
            onPress={deleteSelected}
            disabled={!selected.size}
          >
            <ThemedText type="defaultSemiBold">Delete Selected ({selected.size})</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={refresh}>
            <ThemedText type="defaultSemiBold">Refresh</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>

      <StatusGrid
        items={items}
        onPressItem={onPressItem}
        selected={selected}
        onToggleSelect={onToggleSelect}
        emptyText="No saved items yet."
      />

      <MediaPreview
        visible={!!preview}
        item={preview}
        onClose={() => setPreview(null)}
        onShare={shareItem}
      />
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerIcon: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbar: {
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  button: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});