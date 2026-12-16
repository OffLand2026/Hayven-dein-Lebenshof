import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Sponsorship } from '@/data/animals';
import { useColorScheme } from '@/hooks/use-color-scheme';

const colors = {
  gesucht: { light: { bg: '#FFF1D6', fg: '#8A5300' }, dark: { bg: '#4A3510', fg: '#FFD58A' } },
  vergeben: { light: { bg: '#DFF3E4', fg: '#1E6B35' }, dark: { bg: '#17382A', fg: '#9BE3B0' } },
} as const;

export function SponsorshipBadge({
  status,
  style,
}: {
  status: Sponsorship;
  style?: StyleProp<ViewStyle>;
}) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = colors[status][scheme];

  return (
    <View style={[styles.badge, { backgroundColor: c.bg }, style]}>
      <ThemedText type="smallBold" style={{ color: c.fg }}>
        {status === 'gesucht' ? 'Patenschaft gesucht' : 'Hat Patenschaft'}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.three,
  },
});
