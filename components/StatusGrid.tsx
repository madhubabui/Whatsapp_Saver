import React, { useMemo } from 'react';
import { FlatList, TouchableOpacity, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { ThemedView } from './ThemedView';
import { ThemedText } from './ThemedText';

export type MediaItem = {
  uri: string; // content:// or file://
  name: string;
  mimeType: string | null;
};

type Props = {
  items: MediaItem[];
  onPressItem: (item: MediaItem) => void;
  selected?: Set<string>;
  onToggleSelect?: (item: MediaItem) => void;
  emptyText?: string;
};

export function StatusGrid({ items, onPressItem, selected, onToggleSelect, emptyText }: Props) {
  const data = useMemo(() => items, [items]);

  if (!data.length) {
    return (
      <ThemedView style={styles.empty}>
        <ThemedText>{emptyText ?? 'No items found.'}</ThemedText>
      </ThemedView>
    );
  }

  return (
    <FlatList
      data={data}
      numColumns={3}
      keyExtractor={(item) => item.uri}
      renderItem={({ item }) => {
        const isSelected = selected?.has(item.uri) ?? false;
        const isVideo = (item.mimeType ?? '').startsWith('video/');
        return (
          <TouchableOpacity style={styles.cell} onPress={() => onPressItem(item)} onLongPress={() => onToggleSelect?.(item)}>
            <Image source={{ uri: item.uri }} style={styles.thumbnail} contentFit="cover" />
            {isVideo ? (
              <View style={styles.badge}>
                <ThemedText style={styles.badgeText}>Video</ThemedText>
              </View>
            ) : null}
            {isSelected ? <View style={styles.selectedOverlay} /> : null}
          </TouchableOpacity>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1 / 3,
    aspectRatio: 1,
    margin: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: '#00000088',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
  },
  selectedOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#0080FF44',
    borderWidth: 2,
    borderColor: '#0af',
  },
  empty: {
    padding: 24,
    alignItems: 'center',
  },
});