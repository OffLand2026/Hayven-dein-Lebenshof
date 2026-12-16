import { StyleSheet, Text, View } from 'react-native';

import { speciesColor, speciesEmoji, type Species } from '@/data/animals';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
  species: Species;
  size?: number;
};

/** Runder Platzhalter-Avatar mit Emoji, bis echte Fotos vorliegen. */
export function AnimalAvatar({ species, size = 56 }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';

  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: speciesColor[species][scheme],
        },
      ]}>
      <Text style={{ fontSize: size * 0.55 }}>{speciesEmoji[species]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
