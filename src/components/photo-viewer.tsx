import { Image } from 'expo-image';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import type { Photo } from '@/data/animals';

type Props = {
  photos: Photo[];
  /** Index des angezeigten Fotos, oder null wenn geschlossen */
  index: number | null;
  onChangeIndex: (index: number | null) => void;
  title?: string;
};

/** Vollbild-Ansicht für Fotos mit Vor/Zurück und Schließen. */
export function PhotoViewer({ photos, index, onChangeIndex, title }: Props) {
  const open = index !== null && photos.length > 0;
  const current = index ?? 0;
  const close = () => onChangeIndex(null);

  return (
    <Modal visible={open} animationType="fade" transparent onRequestClose={close}>
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.topBar}>
            <Text style={styles.counter}>
              {title ? `${title} · ` : ''}
              {current + 1} / {photos.length}
            </Text>
            <Pressable
              onPress={close}
              accessibilityRole="button"
              accessibilityLabel="Foto schließen"
              hitSlop={12}>
              <Text style={styles.close}>✕</Text>
            </Pressable>
          </View>

          {open && (
            <Image
              source={photos[current]}
              style={styles.image}
              contentFit="contain"
              transition={150}
              accessibilityIgnoresInvertColors
            />
          )}

          {photos.length > 1 && (
            <View style={styles.bottomBar}>
              <NavButton
                label="‹"
                a11y="Vorheriges Foto"
                disabled={current === 0}
                onPress={() => onChangeIndex(current - 1)}
              />
              <NavButton
                label="›"
                a11y="Nächstes Foto"
                disabled={current === photos.length - 1}
                onPress={() => onChangeIndex(current + 1)}
              />
            </View>
          )}
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function NavButton(props: { label: string; a11y: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.a11y}
      style={[styles.navButton, props.disabled && styles.disabled]}>
      <Text style={styles.navText}>{props.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
  },
  safe: {
    flex: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counter: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
  },
  close: {
    color: '#fff',
    fontSize: 24,
    padding: Spacing.one,
  },
  image: {
    flex: 1,
    width: '100%',
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.five,
  },
  navButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    color: '#fff',
    fontSize: 32,
    lineHeight: 36,
  },
  disabled: {
    opacity: 0.3,
  },
});
