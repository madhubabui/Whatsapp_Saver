import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { pickWhatsAppStatusesDir, saveSettings, loadSettings } from '@/constants/saf';
import * as MediaLibrary from 'expo-media-library';

export default function SettingsScreen() {
  const [statusesUri, setStatusesUri] = useState<string | null>(null);
  const [mediaPerm, setMediaPerm] = useState<boolean>(false);

  useEffect(() => {
    (async () => {
      const s = await loadSettings();
      setStatusesUri(s.whatsappStatusesUri ?? null);
      await ensureMediaPermission();
    })();
  }, []);

  async function ensureMediaPermission() {
    const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync();
    if (status !== 'granted') {
      const req = await MediaLibrary.requestPermissionsAsync();
      setMediaPerm(req.status === 'granted');
    } else {
      setMediaPerm(true);
    }
  }

  async function connectFolder() {
    try {
      const uri = await pickWhatsAppStatusesDir();
      if (!uri) {
        Alert.alert('Folder not selected', 'You can try again.');
        return;
      }
      setStatusesUri(uri);
      await saveSettings({ whatsappStatusesUri: uri });
      Alert.alert('Connected', 'Statuses folder connected.');
    } catch {
      Alert.alert('Error', 'Failed to connect folder.');
    }
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#25D366', dark: '#0D2A1E' }}
      headerImage={
        <View style={styles.headerIcon}>
          <IconSymbol size={128} color="#ffffff" name="gearshape.fill" />
        </View>
      }
    >
      <ThemedView style={styles.section}>
        <ThemedText type="title">Permissions</ThemedText>
        <ThemedText>Media Library: {mediaPerm ? 'Granted' : 'Not granted'}</ThemedText>
        {!mediaPerm ? (
          <TouchableOpacity style={styles.button} onPress={ensureMediaPermission}>
            <ThemedText type="defaultSemiBold">Grant Media Permission</ThemedText>
          </TouchableOpacity>
        ) : null}
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="title">Connect Statuses Folder</ThemedText>
        <ThemedText>
          Tap the button below and select the WhatsApp statuses folder. This is typically named ".Statuses".
          On some devices you may need to navigate to WhatsApp > Media > .Statuses.
        </ThemedText>
        <ThemedText>Current: {statusesUri ? statusesUri : 'Not connected'}</ThemedText>
        <TouchableOpacity style={styles.button} onPress={connectFolder}>
          <ThemedText type="defaultSemiBold">Select Folder</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText>
          Notes: Due to Android storage rules, the app uses the system file picker to access the folder you choose.
          You can always change the folder here.
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerIcon: {
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: 8,
  },
  button: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
});