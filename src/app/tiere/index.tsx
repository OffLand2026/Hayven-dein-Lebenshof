import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AnimalAvatar } from '@/components/animal-avatar';
import { SponsorshipBadge } from '@/components/sponsorship-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ageText, animals, speciesEmoji, type Species } from '@/data/animals';
import { useTheme } from '@/hooks/use-theme';

type Filter = 'Alle' | Species;

export default function TiereScreen() {
  const theme = useTheme();
  const [filter, setFilter] = useState<Filter>('Alle');

  const speciesOnFarm = useMemo(
    () => Array.from(new Set(animals.map((animal) => animal.species))),
    []
  );
  const filters: Filter[] = ['Alle', ...speciesOnFarm];

  const visible = animals
    .filter((animal) => filter === 'Alle' || animal.species === filter)
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}>
      <View style={styles.inner}>
        {Platform.OS === 'web' && <ThemedText type="subtitle">Unsere Tiere</ThemedText>}

        <ThemedText themeColor="textSecondary">
          {animals.length} Tiere leben auf Hayven. Tippe auf ein Tier, um seine Geschichte zu lesen.
        </ThemedText>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {filters.map((f) => {
            const active = f === filter;
            return (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}>
                <ThemedView
                  type={active ? 'backgroundSelected' : 'backgroundElement'}
                  style={styles.filterChip}>
                  <ThemedText type="small" themeColor={active ? 'text' : 'textSecondary'}>
                    {f === 'Alle' ? 'Alle' : `${speciesEmoji[f]} ${f}`}
                  </ThemedText>
                </ThemedView>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          {visible.map((animal) => (
            <Link key={animal.id} href={`/tiere/${animal.id}`} asChild>
              <Pressable style={({ pressed }) => pressed && styles.pressed}>
                <ThemedView type="backgroundElement" style={styles.card}>
                  <AnimalAvatar species={animal.species} photo={animal.photo} />
                  <View style={styles.cardText}>
                    <ThemedText type="smallBold" style={styles.name}>
                      {animal.name}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {animal.species} · {ageText(animal)}
                    </ThemedText>
                    <SponsorshipBadge status={animal.sponsorship} />
                  </View>
                  <ThemedText themeColor="textSecondary">›</ThemedText>
                </ThemedView>
              </Pressable>
            </Link>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'web' ? Spacing.six + Spacing.three : Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  filters: {
    gap: Spacing.two,
  },
  filterChip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
  },
  list: {
    gap: Spacing.two,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.four,
  },
  cardText: {
    flex: 1,
    gap: Spacing.one,
  },
  name: {
    fontSize: 18,
    lineHeight: 24,
  },
  pressed: {
    opacity: 0.7,
  },
});
