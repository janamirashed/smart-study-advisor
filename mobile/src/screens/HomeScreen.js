import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { fetchCourses } from '../services/api';

// palette (soft sage / dusty pink / sky)
const C = {
  bg: '#EFF4EF',   // soft sage white
  card: '#FAFCFA',
  sage: '#7A9E7A',   // muted sage green
  sageDark: '#4A6B4A',
  sageLight: '#D4E8D4',
  pink: '#C49494',   // dusty rose
  pinkDark: '#7A4A4A',
  pinkLight: '#EED8D8',
  sky: '#8ABFCF',   // muted sky blue (interest selected)
  skyDark: '#2A5A6B',
  skyLight: '#CCE4EE',
  text: '#2E3D2E',   // dark forest
  muted: '#7A8A7A',
  border: '#D4E0D4',
  white: '#FFFFFF',
};

// year section accent colors (for the accordion headers)
const YEAR_COLORS = {
  1: { bg: '#D4E8D4', accent: '#5A8A5A', text: '#2D4D2D' },  // sage
  2: { bg: '#CCE4EE', accent: '#3A7A9A', text: '#1A3A4D' },  // sky
  3: { bg: '#EAE0CC', accent: '#8A6A20', text: '#4D3A10' },  // amber
  4: { bg: '#E0D4EA', accent: '#7A4A9A', text: '#3A2050' },  // lavender
  5: { bg: '#EED8D8', accent: '#9A5A5A', text: '#4D2D2D' },  // dusty rose (electives)
};

// difficulty chip colors
const DIFF_CHIP = {
  easy: { bg: '#D4E8D4', text: '#2D5E2D', border: '#A8CFAA' },
  medium: { bg: '#EAE0CC', text: '#5E4A1A', border: '#CFBF8A' },
  hard: { bg: '#EAD0D0', text: '#5E1A1A', border: '#CF8A8A' },
};

// interest topics - must match backend topic IDs exactly
const INTERESTS = [
  { id: 'ai', label: 'AI & ML', icon: 'hardware-chip-outline' },
  { id: 'programming', label: 'Programming', icon: 'code-slash-outline' },
  { id: 'data', label: 'Data & Databases', icon: 'bar-chart-outline' },
  { id: 'networks', label: 'Networks', icon: 'globe-outline' },
  { id: 'systems', label: 'Systems & OS', icon: 'server-outline' },
  { id: 'hardware', label: 'Hardware', icon: 'hardware-chip-outline' },
  { id: 'control', label: 'Control & Embedded', icon: 'settings-outline' },
  { id: 'software_eng', label: 'Software Eng', icon: 'construct-outline' },
  { id: 'math', label: 'Mathematics', icon: 'calculator-outline' },
];

const DIFFICULTY = [
  { label: 'Easy', value: 'easy', activeBg: '#7A9E7A', activeTxt: '#fff', inactiveBg: '#D4E8D4', inactiveTxt: '#4A6B4A' },
  { label: 'Medium', value: 'medium', activeBg: '#C4A060', activeTxt: '#fff', inactiveBg: '#EAE0CC', inactiveTxt: '#6B4A1A' },
  { label: 'Hard', value: 'hard', activeBg: '#C47070', activeTxt: '#fff', inactiveBg: '#EAD0D0', inactiveTxt: '#6B2020' },
];

// year section accordion
function YearSection({ year, courses, selectedIds, onToggle }) {
  const [expanded, setExpanded] = useState(false);
  const label = year === 5 ? 'Electives' : `Year ${year}`;
  const colors = YEAR_COLORS[year] || YEAR_COLORS[1];
  const selectedCount = courses.filter(c => selectedIds.includes(c.prolog_id)).length;

  return (
    <View style={s.yearSection}>
      <TouchableOpacity
        style={[s.yearHeader, { backgroundColor: colors.bg }]}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.8}
      >
        <View style={s.yearHeaderLeft}>
          <View style={[s.yearDot, { backgroundColor: colors.accent }]} />
          <Text style={[s.yearTitle, { color: colors.text }]}>{label}</Text>
          {selectedCount > 0 && (
            <View style={[s.yearBadge, { backgroundColor: colors.accent }]}>
              <Text style={s.yearBadgeTxt}>{selectedCount}</Text>
            </View>
          )}
        </View>
        <Feather
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18} color={colors.accent}
        />
      </TouchableOpacity>

      {expanded && (
        <View style={s.yearBody}>
          {courses.map(course => {
            const sel = selectedIds.includes(course.prolog_id);
            const col = DIFF_CHIP[course.difficulty] || DIFF_CHIP.medium;
            return (
              <TouchableOpacity
                key={course.prolog_id}
                style={[s.courseChip, {
                  backgroundColor: sel ? col.bg : C.white,
                  borderColor: sel ? col.border : C.border,
                }]}
                onPress={() => onToggle(course.prolog_id)}
                activeOpacity={0.75}
              >
                {sel && <Feather name="check" size={12} color={col.text} style={{ marginRight: 4 }} />}
                <Text style={[s.courseChipTxt, { color: sel ? col.text : C.muted }]} numberOfLines={1}>
                  {course.name}
                </Text>
                <Text style={[s.courseCode, { color: sel ? col.text + '99' : C.muted + '88' }]}>
                  {course.code}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

// main screen
export default function HomeScreen({ navigation }) {
  const [name, setName] = useState('');
  const [courses, setCourses] = useState([]);        // from API
  const [groupedCourses, setGroupedCourses] = useState({});
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedCourses, setSelectedCourses] = useState([]);   // prolog_id[]
  const [selectedInterests, setSelectedInterests] = useState([]);  // topic id[]
  const [difficulty, setDifficulty] = useState('medium');
  const [mode, setMode] = useState('prolog');
  const [scale] = useState(new Animated.Value(1));

  // fetch courses on mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchCourses();
        if (cancelled) return;
        setCourses(data);
        // Group by year
        const grouped = {};
        data.forEach(c => {
          const key = c.year;
          if (!grouped[key]) grouped[key] = [];
          grouped[key].push(c);
        });
        setGroupedCourses(grouped);
      } catch (e) {
        if (!cancelled) setLoadError(e.message);
      } finally {
        if (!cancelled) setLoadingCourses(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const toggleCourse = useCallback((prologId) => {
    setSelectedCourses(prev =>
      prev.includes(prologId) ? prev.filter(id => id !== prologId) : [...prev, prologId]
    );
  }, []);

  const toggleInterest = useCallback((topicId) => {
    setSelectedInterests(prev =>
      prev.includes(topicId) ? prev.filter(id => id !== topicId) : [...prev, topicId]
    );
  }, []);

  const onPress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();

    navigation.navigate('Results', {
      mode,
      preferences: {
        name,
        completedCourses: selectedCourses,     // prolog_id[]
        interests: selectedInterests,           // topic id[]
        difficulty,                             // lowercase
      },
    });
  };

  const canSubmit = name.trim().length > 0 && selectedCourses.length > 0 && selectedInterests.length > 0;
  const sortedYears = Object.keys(groupedCourses).map(Number).sort((a, b) => a - b);

  return (
    <SafeAreaView style={s.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* header */}
        <View style={s.header}>
          <Text style={s.overline}>SMART STUDY</Text>
          <Text style={s.title}>
            Find your <Text style={s.titleAccent}>next course</Text>
          </Text>
        </View>

        {/* name (required) */}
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

        {/* mode cards */}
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

        {/* courses grouped by year */}
        <View style={s.labelRow}>
          <Text style={s.label}>Courses Done</Text>
          {selectedCourses.length > 0 && (
            <View style={s.badge}><Text style={s.badgeTxt}>{selectedCourses.length}</Text></View>
          )}
        </View>

        {loadingCourses ? (
          <View style={s.loadingRow}>
            <ActivityIndicator size="small" color={C.sage} />
            <Text style={s.loadingRowTxt}>Loading courses...</Text>
          </View>
        ) : loadError ? (
          <View style={s.errorRow}>
            <Feather name="alert-circle" size={14} color="#C47070" />
            <Text style={s.errorTxt}>Could not load courses: {loadError}</Text>
          </View>
        ) : (
          sortedYears.map(year => (
            <YearSection
              key={year}
              year={year}
              courses={groupedCourses[year]}
              selectedIds={selectedCourses}
              onToggle={toggleCourse}
            />
          ))
        )}

        {/* difficulty */}
        <Text style={[s.label, { marginTop: 12 }]}>Difficulty Preference</Text>
        <View style={s.diffRow}>
          {DIFFICULTY.map(d => {
            const active = difficulty === d.value;
            return (
              <TouchableOpacity
                key={d.value}
                style={[s.diffPill, { backgroundColor: active ? d.activeBg : d.inactiveBg }]}
                onPress={() => setDifficulty(d.value)} activeOpacity={0.8}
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

        {/* Interests (topic IDs) */}
        <View style={s.labelRow}>
          <Text style={s.label}>Interests</Text>
          {selectedInterests.length > 0 && (
            <View style={s.badge}><Text style={s.badgeTxt}>{selectedInterests.length}</Text></View>
          )}
        </View>
        <View style={s.chips}>
          {INTERESTS.map(item => {
            const sel = selectedInterests.includes(item.id);
            return (
              <TouchableOpacity
                key={item.id}
                style={[s.interestChip, {
                  backgroundColor: sel ? C.skyLight : C.white,
                  borderColor: sel ? C.sky : C.border,
                }]}
                onPress={() => toggleInterest(item.id)}
                activeOpacity={0.75}
              >
                <Ionicons name={item.icon} size={14}
                  color={sel ? C.skyDark : C.muted} style={{ marginRight: 6 }} />
                <Text style={[s.chipTxt, { color: sel ? C.skyDark : C.muted }]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* submit */}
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

  // year accordion
  yearSection: { marginBottom: 8 },
  yearHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14,
  },
  yearHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  yearDot: { width: 8, height: 8, borderRadius: 4 },
  yearTitle: { fontSize: 14, fontWeight: '700' },
  yearBadge: { borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1, marginLeft: 2 },
  yearBadgeTxt: { color: '#fff', fontSize: 10, fontWeight: '700' },
  yearBody: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 7,
    paddingHorizontal: 6, paddingTop: 8, paddingBottom: 4,
  },

  // course chips inside year
  courseChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 11, paddingVertical: 8,
    borderRadius: 22, borderWidth: 1.5,
    maxWidth: '100%',
  },
  courseChipTxt: { fontSize: 12, fontWeight: '600', flexShrink: 1 },
  courseCode: { fontSize: 10, fontWeight: '500', marginLeft: 6 },

  // interest chips
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  interestChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 30, borderWidth: 1.5,
  },
  chipTxt: { fontSize: 13, fontWeight: '600' },

  // difficulty
  diffRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  diffPill: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingVertical: 13,
    borderRadius: 14, gap: 6,
  },
  diffDot: { width: 7, height: 7, borderRadius: 4 },
  diffTxt: { fontSize: 13, fontWeight: '700' },

  // loading / Error
  loadingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 16, backgroundColor: '#fff', borderRadius: 14,
    marginBottom: 12,
  },
  loadingRowTxt: { fontSize: 13, color: '#7A8A7A', fontWeight: '500' },
  errorRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    padding: 14, backgroundColor: '#FDF0F0', borderRadius: 14,
    borderWidth: 1, borderColor: '#EAD0D0', marginBottom: 12,
  },
  errorTxt: { fontSize: 12, color: '#7A3030', flex: 1 },

  // submit
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: 18, paddingVertical: 16, marginTop: 6,
    shadowColor: '#7A9E7A', shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25, shadowRadius: 12, elevation: 6,
  },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
