import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Alert } from 'react-native';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { StatusGrid, type MediaItem } from '@/components/StatusGrid';
import { MediaPreview } from '@/components/MediaPreview';
import { loadSettings, listStatusesFromUri, saveToGalleryFromContentUri } from '@/constants/saf';

export default function StatusesScreen() {
  const [dirUri, setDirUri] = useState<string | null>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      if (s.whatsappStatusesUri) {
        setDirUri(s.whatsappStatusesUri);
        await refresh(s.whatsappStatusesUri);
      }
    })();
  }, []);

  async function refresh(uri: string) {
    setLoading(true);
    try {
      const files = await listStatusesFromUri(uri);
      // Filter out non-media just in case
      const media = files.filter((f) => (f.mimeType ?? '').startsWith('image/') || (f.mimeType ?? '').startsWith('video/'));
      setItems(media);
    } catch (e) {
      Alert.alert('Error', 'Failed to list statuses for selected folder.');
    } finally {
      setLoading(false);
    }
  }

  const onPressItem = (item: MediaItem) => setPreview(item);
  const onToggleSelect = (item: MediaItem) => {
    const next = new Set(selected);
    if (next.has(item.uri)) next.delete(item.uri);
    else next.add(item.uri);
    setSelected(next);
  };

  const headerImage = useMemo(
    () => (
      <View style={styles.headerIcon}>
        <IconSymbol size={128} color="#ffffff" name="eye.fill" />
      </View>
    ),
    []
  );

  async function saveItem(item: MediaItem) {
    try {
      const savedUri = await saveToGalleryFromContentUri(item.uri, item.name);
      Alert.alert('Saved', 'Saved to gallery.\n' + savedUri);
    } catch (e) {
      Alert.alert('Error', 'Failed to save item.');
    }
  }

  async function saveSelected() {
    if (!selected.size) return;
    const pending = items.filter((i) => selected.has(i.uri));
    let ok = 0; let fail = 0;
    for (const item of pending) {
      try {
        await saveToGalleryFromContentUri(item.uri, item.name);
        ok += 1;
      } catch {
        fail += 1;
      }
    }
    Alert.alert('Save complete', `Saved ${ok} / ${pending.length}${fail ? `, failed ${fail}` : ''}`);
    setSelected(new Set());
  }

  return (
    <ParallaxScrollView headerBackgroundColor={{ light: '#34B7F1', dark: '#0B1A20' }} headerImage={headerImage}>
      <ThemedView style={styles.toolbar}>
        <ThemedText type="title">WhatsApp Statuses</ThemedText>
        <ThemedText>{dirUri ? 'Folder connected' : 'Go to Settings to connect the Statuses folder'}</ThemedText>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, !selected.size && styles.buttonDisabled]}
            onPress={saveSelected}
            disabled={!selected.size}
          >
            <ThemedText type="defaultSemiBold">Save Selected ({selected.size})</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => dirUri && refresh(dirUri)}>
            <ThemedText type="defaultSemiBold">{loading ? 'Refreshing...' : 'Refresh'}</ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>

      <StatusGrid
        items={items}
        onPressItem={onPressItem}
        selected={selected}
        onToggleSelect={onToggleSelect}
        emptyText={dirUri ? 'No statuses found right now.' : 'Please connect the Statuses folder in Settings.'}
      />

      <MediaPreview
        visible={!!preview}
        item={preview}
        onClose={() => setPreview(null)}
        onSave={saveItem}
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