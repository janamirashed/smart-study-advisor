import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// soft ghibli inspired card colors
const CARD_COLORS = [
  { bg: '#D4E8D4', border: '#A8C8AA', text: '#2D4D2D', badge: '#5A8A5A' }, // sage
  { bg: '#EED8D8', border: '#D4A8A8', text: '#4D2D2D', badge: '#9A5A5A' }, // dusty rose
  { bg: '#CCE4EE', border: '#90BFD4', text: '#1A3A4D', badge: '#3A7A9A' }, // sky blue
  { bg: '#EAE0CC', border: '#CFC090', text: '#4D3A10', badge: '#8A6A20' }, // warm amber
  { bg: '#E0D4EA', border: '#C0A8D4', text: '#3A2050', badge: '#7A4A9A' }, // soft lavender
  { bg: '#D4EAE4', border: '#90CFC0', text: '#1A4040', badge: '#3A8A7A' }, // seafoam
];

// difficulty badge colors from the card's own accent/badge color
// so the dot + badge always match the card — no visual clash.
const getDiffStyle = (difficulty, cardBadge) => {
  return {
    bg: cardBadge + '22',  // 13% opacity tint of card accent
    dot: cardBadge,
    text: cardBadge,
  };
};

export default function RecommendationCard({ course, index }) {
  const col = CARD_COLORS[index % CARD_COLORS.length];
  const diff = getDiffStyle(course.difficulty, col.badge);

  // capitalize difficulty label for display
  const diffLabel = course.difficulty
    ? course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)
    : '';

  // description line: AI → reason, Prolog → topic fallback
  const description = course.reason || (course.topic ? `Topic: ${course.topic}` : '');

  return (
    <View style={[s.card, { backgroundColor: col.bg, borderColor: col.border }]}>
      {/* number + title */}
      <View style={s.topRow}>
        <View style={[s.badge, { backgroundColor: col.badge }]}>
          <Text style={s.badgeTxt}>{index + 1}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[s.name, { color: col.text }]}>{course.name}</Text>
          <Text style={[s.code, { color: col.badge }]}>{course.code}</Text>
        </View>
      </View>

      {/* description (reason for AI, topic for Prolog) */}
      {description ? (
        <Text style={[s.reason, { color: col.text + 'BB' }]}>{description}</Text>
      ) : null}

      {/* difficulty badge */}
      {diffLabel ? (
        <View style={[s.diffBadge, { backgroundColor: diff.bg }]}>
          <View style={[s.dot, { backgroundColor: diff.dot }]} />
          <Text style={[s.diffTxt, { color: diff.text }]}>{diffLabel}</Text>
        </View>
      ) : null}

      {/* prerequisites */}
      {course.prerequisites?.length > 0 && (
        <View style={[s.prereq, { borderTopColor: col.border }]}>
          <Ionicons name="git-branch-outline" size={13} color={col.badge} style={{ marginRight: 5 }} />
          <Text style={[s.prereqTxt, { color: col.text + 'AA' }]}>
            Requires: {course.prerequisites.join(', ')}
          </Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: 22, padding: 18,
    borderWidth: 1.5, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 12 },
  badge: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  badgeTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
  name: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  code: { fontSize: 12, fontWeight: '700', marginTop: 1, opacity: 0.85 },
  reason: { fontSize: 13, lineHeight: 20, marginBottom: 12 },
  diffBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  diffTxt: { fontSize: 12, fontWeight: '700' },
  prereq: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 10, paddingTop: 10, borderTopWidth: 1,
  },
  prereqTxt: { fontSize: 12, flex: 1 },
});
