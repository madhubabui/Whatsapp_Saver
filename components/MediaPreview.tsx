import React from 'react';
import { Modal, View, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Video, ResizeMode } from 'expo-av';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

import type { MediaItem } from './StatusGrid';

type Props = {
  visible: boolean;
  item: MediaItem | null;
  onClose: () => void;
  onSave?: (item: MediaItem) => void;
  onShare?: (item: MediaItem) => void;
};

export function MediaPreview({ visible, item, onClose, onSave, onShare }: Props) {
  const isVideo = (item?.mimeType ?? '').startsWith('video/');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <ThemedView style={styles.container}>
          {item ? (
            isVideo ? (
              <Video
                source={{ uri: item.uri }}
                style={styles.media}
                useNativeControls
                resizeMode={ResizeMode.CONTAIN}
              />
            ) : (
              <Image source={{ uri: item.uri }} style={styles.media} contentFit="contain" />
            )
          ) : null}
          <View style={styles.actions}>
            {item && onSave ? (
              <TouchableOpacity style={styles.button} onPress={() => onSave?.(item)}>
                <ThemedText type="defaultSemiBold">Save</ThemedText>
              </TouchableOpacity>
            ) : null}
            {item && onShare ? (
              <TouchableOpacity style={styles.button} onPress={() => onShare?.(item)}>
                <ThemedText type="defaultSemiBold">Share</ThemedText>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={[styles.button, styles.close]} onPress={onClose}>
              <ThemedText type="defaultSemiBold">Close</ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#00000066',
    justifyContent: 'center',
    padding: 16,
  },
  container: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  media: {
    width: '100%',
    height: 360,
    backgroundColor: '#000',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    justifyContent: 'flex-end',
  },
  button: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#ddd',
  },
  close: {
    backgroundColor: '#bbb',
  },
});