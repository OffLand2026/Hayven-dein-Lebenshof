import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { speciesColor, speciesEmoji, type Photo, type Species } from '@/data/animals';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
  species: Species;
  photo?: Photo;
  size?: number;
};

/** Rundes Tierbild: das Foto, falls vorhanden, sonst ein Emoji der Tierart. */
export function AnimalAvatar({ species, photo, size = 56 }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const circle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: speciesColor[species][scheme],
  };

  if (photo) {
    return (
      <Image
        source={photo}
        style={circle}
        contentFit="cover"
        transition={200}
        accessibilityIgnoresInvertColors
      />
    );
  }

  return (
    <View style={[styles.center, circle]}>
      <Text style={{ fontSize: size * 0.55 }}>{speciesEmoji[species]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
