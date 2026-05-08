import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';

// ── Palette (soft sage / dusty pink / sky) ────────────────
const C = {
  bg:          '#EFF4EF',   // soft sage white
  card:        '#FAFCFA',
  sage:        '#7A9E7A',   // muted sage green
  sageDark:    '#4A6B4A',
  sageLight:   '#D4E8D4',
  pink:        '#C49494',   // dusty rose
  pinkDark:    '#7A4A4A',
  pinkLight:   '#EED8D8',
  sky:         '#8ABFCF',   // muted sky blue (interest selected)
  skyDark:     '#2A5A6B',
  skyLight:    '#CCE4EE',
  text:        '#2E3D2E',   // dark forest
  muted:       '#7A8A7A',
  border:      '#D4E0D4',
  white:       '#FFFFFF',
};

// Difficulty → chip color mapping
const DIFF_CHIP = {
  Easy:   { bg: '#D4E8D4', text: '#2D5E2D', border: '#A8CFAA' },
  Medium: { bg: '#EAE0CC', text: '#5E4A1A', border: '#CFBF8A' },
  Hard:   { bg: '#EAD0D0', text: '#5E1A1A', border: '#CF8A8A' },
};

// Courses with difficulty mapped
const COURSES = [
  { label: 'Math 101',      difficulty: 'Easy'   },
  { label: 'CS 101',        difficulty: 'Easy'   },
  { label: 'Physics 101',   difficulty: 'Medium' },
  { label: 'CS 201',        difficulty: 'Medium' },
  { label: 'Algorithms',    difficulty: 'Hard'   },
  { label: 'Databases',     difficulty: 'Medium' },
  { label: 'Networks',      difficulty: 'Medium' },
  { label: 'AI Intro',      difficulty: 'Medium' },
  { label: 'Linear Algebra',difficulty: 'Hard'   },
  { label: 'Statistics',    difficulty: 'Medium' },
  { label: 'Software Eng',  difficulty: 'Hard'   },
];

const INTERESTS = [
  { label: 'AI & ML',        icon: 'hardware-chip-outline'  },
  { label: 'Web Dev',        icon: 'globe-outline'          },
  { label: 'Data Science',   icon: 'bar-chart-outline'      },
  { label: 'Cybersecurity',  icon: 'lock-closed-outline'    },
  { label: 'Mobile Dev',     icon: 'phone-portrait-outline' },
  { label: 'Game Dev',       icon: 'game-controller-outline'},
  { label: 'Cloud',          icon: 'cloud-outline'          },
  { label: 'Bioinformatics', icon: 'flask-outline'          },
];

const DIFFICULTY = [
  { label: 'Easy',   activeBg: '#7A9E7A', activeTxt: '#fff', inactiveBg: '#D4E8D4', inactiveTxt: '#4A6B4A' },
  { label: 'Medium', activeBg: '#C4A060', activeTxt: '#fff', inactiveBg: '#EAE0CC', inactiveTxt: '#6B4A1A' },
  { label: 'Hard',   activeBg: '#C47070', activeTxt: '#fff', inactiveBg: '#EAD0D0', inactiveTxt: '#6B2020' },
];

export default function HomeScreen({ navigation }) {
  const [name, setName] = useState('');
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [difficulty, setDifficulty] = useState('Medium');
  const [mode, setMode] = useState('prolog');
  const [scale] = useState(new Animated.Value(1));

  const toggle = (item, list, setList) =>
    setList(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);

  const onPress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    navigation.navigate('Results', {
      mode,
      preferences: { name, completedCourses: selectedCourses, interests: selectedInterests, difficulty },
    });
  };

  // Name is required
  const canSubmit = name.trim().length > 0 && selectedCourses.length > 0 && selectedInterests.length > 0;

  return (
    <SafeAreaView style={s.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* ── Header ─────────────────────── */}
        <View style={s.header}>
          <Text style={s.overline}>SMART STUDY</Text>
          <Text style={s.title}>
            Find your <Text style={s.titleAccent}>next course</Text>
          </Text>
        </View>

        {/* ── Name (required) ────────────── */}
        <View style={[s.inputRow, name.trim().length === 0 && s.inputRowRequired]}>
          <Feather name="user" size={16} color={C.muted} />
          <TextInput
            style={s.input}
            placeholder="Your name *"
            placeholderTextColor={C.muted}
            value={name}
            onChangeText={setName}
          />
          {name.trim().length > 0 && (
            <Feather name="check-circle" size={15} color={C.sage} />
          )}
        </View>

        {/* ── Mode cards ────────────────── */}
        <Text style={s.label}>Advisor Mode</Text>
        <View style={s.modeRow}>
          <TouchableOpacity
            style={[s.modeCard, mode === 'prolog' ? s.modeActiveSage : s.modeInactive]}
            onPress={() => setMode('prolog')} activeOpacity={0.85}
          >
            <MaterialCommunityIcons name="brain" size={36}
              color={mode === 'prolog' ? C.white : C.muted} />
            <Text style={[s.modeTitle, { color: mode === 'prolog' ? C.white : C.muted }]}>Logic</Text>
            <Text style={[s.modeSub, { color: mode === 'prolog' ? 'rgba(255,255,255,0.75)' : '#A0B0A0' }]}>
              Prolog Engine
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.modeCard, mode === 'ai' ? s.modeActivePink : s.modeInactive]}
            onPress={() => setMode('ai')} activeOpacity={0.85}
          >
            <Ionicons name="sparkles" size={34}
              color={mode === 'ai' ? C.white : C.muted} />
            <Text style={[s.modeTitle, { color: mode === 'ai' ? C.white : C.muted }]}>AI</Text>
            <Text style={[s.modeSub, { color: mode === 'ai' ? 'rgba(255,255,255,0.75)' : '#A0B0A0' }]}>
              Gemini API
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Courses (difficulty-mapped colors) ── */}
        <View style={s.labelRow}>
          <Text style={s.label}>Courses Done</Text>
          {selectedCourses.length > 0 && (
            <View style={s.badge}><Text style={s.badgeTxt}>{selectedCourses.length}</Text></View>
          )}
        </View>
        <View style={s.chips}>
          {COURSES.map(course => {
            const sel = selectedCourses.includes(course.label);
            const col = DIFF_CHIP[course.difficulty];
            return (
              <TouchableOpacity
                key={course.label}
                style={[s.chip, {
                  backgroundColor: sel ? col.bg : C.white,
                  borderColor: sel ? col.border : C.border,
                }]}
                onPress={() => toggle(course.label, selectedCourses, setSelectedCourses)}
                activeOpacity={0.75}
              >
                {sel && <Feather name="check" size={12} color={col.text} style={{ marginRight: 4 }} />}
                <Text style={[s.chipTxt, { color: sel ? col.text : C.muted }]}>{course.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Difficulty ────────────────── */}
        <Text style={s.label}>Difficulty</Text>
        <View style={s.diffRow}>
          {DIFFICULTY.map(d => {
            const active = difficulty === d.label;
            return (
              <TouchableOpacity
                key={d.label}
                style={[s.diffPill, { backgroundColor: active ? d.activeBg : d.inactiveBg }]}
                onPress={() => setDifficulty(d.label)} activeOpacity={0.8}
              >
                <View style={[s.diffDot, {
                  backgroundColor: active ? 'rgba(255,255,255,0.5)' : d.activeBg
                }]} />
                <Text style={[s.diffTxt, { color: active ? d.activeTxt : d.inactiveTxt }]}>
                  {d.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Interests (uniform sky color) ─── */}
        <View style={s.labelRow}>
          <Text style={s.label}>Interests</Text>
          {selectedInterests.length > 0 && (
            <View style={s.badge}><Text style={s.badgeTxt}>{selectedInterests.length}</Text></View>
          )}
        </View>
        <View style={s.chips}>
          {INTERESTS.map(item => {
            const sel = selectedInterests.includes(item.label);
            return (
              <TouchableOpacity
                key={item.label}
                style={[s.interestChip, {
                  backgroundColor: sel ? C.skyLight : C.white,
                  borderColor: sel ? C.sky : C.border,
                }]}
                onPress={() => toggle(item.label, selectedInterests, setSelectedInterests)}
                activeOpacity={0.75}
              >
                <Ionicons name={item.icon} size={14}
                  color={sel ? C.skyDark : C.muted} style={{ marginRight: 6 }} />
                <Text style={[s.chipTxt, { color: sel ? C.skyDark : C.muted }]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Submit ────────────────────── */}
        <Animated.View style={{ transform: [{ scale }] }}>
          <TouchableOpacity
            style={[s.btn, {
              backgroundColor: canSubmit
                ? (mode === 'ai' ? C.pink : C.sage)
                : '#C8D4C8',
            }]}
            onPress={onPress} disabled={!canSubmit} activeOpacity={0.85}
          >
            {mode === 'ai'
              ? <Ionicons name="sparkles" size={17} color="#fff" style={{ marginRight: 8 }} />
              : <MaterialCommunityIcons name="brain" size={17} color="#fff" style={{ marginRight: 8 }} />
            }
            <Text style={s.btnTxt}>
              {!name.trim() ? 'Enter your name first' : mode === 'ai' ? 'Ask Gemini' : 'Ask Prolog'}
            </Text>
            {canSubmit && <Feather name="arrow-right" size={16} color="#fff" style={{ marginLeft: 6 }} />}
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EFF4EF' },
  scroll: { paddingHorizontal: 20, paddingTop: 8 },

  header: { marginBottom: 18, marginTop: 8 },
  overline: { fontSize: 11, fontWeight: '700', color: '#8A9A8A', letterSpacing: 2, marginBottom: 4 },
  title: { fontSize: 26, fontWeight: '800', color: '#2E3D2E', letterSpacing: -0.3 },
  titleAccent: { color: '#7A9E7A' },

  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 11,
    marginBottom: 20, borderWidth: 1.5, borderColor: '#D4E0D4',
    gap: 10,
  },
  inputRowRequired: { borderColor: '#EAD0D0' },
  input: { flex: 1, fontSize: 14, color: '#2E3D2E' },

  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  label: { fontSize: 15, fontWeight: '700', color: '#2E3D2E', marginBottom: 10, marginTop: 2 },
  badge: { backgroundColor: '#7A9E7A', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeTxt: { color: '#fff', fontSize: 11, fontWeight: '700' },

  modeRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  modeCard: {
    flex: 1, borderRadius: 20, paddingVertical: 20,
    alignItems: 'center', gap: 5,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  modeInactive: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#D4E0D4' },
  modeActiveSage: { backgroundColor: '#7A9E7A' },
  modeActivePink: { backgroundColor: '#C49494' },
  modeTitle: { fontSize: 16, fontWeight: '800' },
  modeSub: { fontSize: 11, fontWeight: '500' },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 13, paddingVertical: 9,
    borderRadius: 30, borderWidth: 1.5,
  },
  interestChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 30, borderWidth: 1.5,
  },
  chipTxt: { fontSize: 13, fontWeight: '600' },

  legend: { flexDirection: 'row', gap: 14, marginBottom: 18, paddingLeft: 2 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendTxt: { fontSize: 11, fontWeight: '600' },

  diffRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  diffPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingVertical: 13,
    borderRadius: 14, gap: 6,
  },
  diffDot: { width: 7, height: 7, borderRadius: 4 },
  diffTxt: { fontSize: 13, fontWeight: '700' },

  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: 18, paddingVertical: 16, marginTop: 6,
    shadowColor: '#7A9E7A', shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25, shadowRadius: 12, elevation: 6,
  },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
