import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AnimalAvatar } from '@/components/animal-avatar';
import { SponsorshipBadge } from '@/components/sponsorship-badge';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { ageText, formatDate, getAnimal } from '@/data/animals';
import { useTheme } from '@/hooks/use-theme';

export default function TierProfilScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const animal = getAnimal(id);
  const theme = useTheme();

  if (!animal) {
    return (
      <ThemedView style={styles.notFound}>
        <ThemedText>Dieses Tier haben wir leider nicht gefunden.</ThemedText>
        <BackLink />
      </ThemedView>
    );
  }

  const facts: [string, string][] = [
    ['Tierart', animal.species],
    ['Geschlecht', animal.sex],
    ['Alter', ageText(animal)],
    ['Auf dem Hof seit', formatDate(animal.arrivedOn)],
    ['Herkunft', animal.origin],
  ];

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: animal.name }} />

      <View style={styles.inner}>
        {Platform.OS === 'web' && <BackLink />}

        <View style={styles.hero}>
          <AnimalAvatar species={animal.species} size={120} />
          <ThemedText type="subtitle">{animal.name}</ThemedText>
          <SponsorshipBadge status={animal.sponsorship} style={styles.heroBadge} />
        </View>

        <ThemedView type="backgroundElement" style={styles.section}>
          {facts.map(([label, value]) => (
            <View key={label} style={styles.factRow}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.factLabel}>
                {label}
              </ThemedText>
              <ThemedText type="small" style={styles.factValue}>
                {value}
              </ThemedText>
            </View>
          ))}
        </ThemedView>

        <View style={styles.block}>
          <ThemedText type="smallBold">Charakter</ThemedText>
          <View style={styles.traits}>
            {animal.traits.map((trait) => (
              <ThemedView key={trait} type="backgroundElement" style={styles.trait}>
                <ThemedText type="small">{trait}</ThemedText>
              </ThemedView>
            ))}
          </View>
        </View>

        <View style={styles.block}>
          <ThemedText type="smallBold">Geschichte</ThemedText>
          <ThemedText>{animal.story}</ThemedText>
        </View>

        {animal.specialNeeds && (
          <View style={styles.block}>
            <ThemedText type="smallBold">Besondere Bedürfnisse</ThemedText>
            <ThemedText>{animal.specialNeeds}</ThemedText>
          </View>
        )}

        <ThemedView type="backgroundElement" style={styles.section}>
          <ThemedText type="smallBold">Patenschaft</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {animal.sponsorship === 'gesucht'
              ? `${animal.name} sucht noch Menschen, die mit einer Patenschaft Futter, Pflege und Tierarztkosten unterstützen.`
              : `${animal.name} hat bereits eine Patenschaft. Danke an alle, die mithelfen!`}
          </ThemedText>
        </ThemedView>
      </View>
    </ScrollView>
  );
}

function BackLink() {
  return (
    <Link href="/tiere" asChild>
      <Pressable style={({ pressed }) => pressed && styles.pressed}>
        <ThemedText type="linkPrimary">‹ Alle Tiere</ThemedText>
      </Pressable>
    </Link>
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
    gap: Spacing.four,
  },
  hero: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  heroBadge: {
    alignSelf: 'center',
  },
  section: {
    padding: Spacing.three,
    borderRadius: Spacing.four,
    gap: Spacing.two,
  },
  factRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  factLabel: {
    width: 130,
  },
  factValue: {
    flex: 1,
  },
  block: {
    gap: Spacing.two,
  },
  traits: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  trait: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.four,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
  },
  pressed: {
    opacity: 0.7,
  },
});
