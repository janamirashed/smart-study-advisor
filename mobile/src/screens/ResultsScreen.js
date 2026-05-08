import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import RecommendationCard from '../components/RecommendationCard';

const MOCK_RESULTS = [
  {
    name: 'Data Structures & Algorithms',
    code: 'CS 301', difficulty: 'Medium',
    reason: "Builds on your CS 201 foundation. Core for AI and web development paths.",
    tags: ['Core', 'Problem Solving'], prerequisites: ['CS 201'],
  },
  {
    name: 'Intro to Machine Learning',
    code: 'CS 420', difficulty: 'Hard',
    reason: "Matches your AI & ML interest. Strong math background makes you ready.",
    tags: ['AI & ML', 'Elective'], prerequisites: ['Linear Algebra', 'Statistics'],
  },
  {
    name: 'Web Technologies',
    code: 'CS 350', difficulty: 'Easy',
    reason: "Great for your Web Dev interest. Practical and project-based.",
    tags: ['Web Dev', 'Practical'], prerequisites: ['CS 101'],
  },
  {
    name: 'Database Systems',
    code: 'CS 310', difficulty: 'Medium',
    reason: "Foundational for data science and web development tracks.",
    tags: ['Data', 'Core'], prerequisites: ['CS 201'],
  },
];

export default function ResultsScreen({ route, navigation }) {
  const { mode, preferences } = route.params;
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnims = useRef(MOCK_RESULTS.map(() => new Animated.Value(50))).current;
  const isAI = mode === 'ai';

  useEffect(() => {
    const t = setTimeout(() => {
      setResults(MOCK_RESULTS);
      setLoading(false);
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      Animated.stagger(90, slideAnims.map(anim =>
        Animated.timing(anim, { toValue: 0, duration: 380, useNativeDriver: true })
      )).start();
    }, 1300);
    return () => clearTimeout(t);
  }, []);

  // Theme-matched gradients: dusty rose for AI, sage green for Prolog
  const gradientColors = isAI
    ? ['#C49494', '#7A4A4A']   // dusty rose → pinkDark
    : ['#7A9E7A', '#4A6B4A'];  // sage → sageDark

  return (
    <SafeAreaView style={s.root}>
      {/* ── Header ─────────────────────── */}
      <LinearGradient colors={gradientColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.header}>
        <TouchableOpacity style={s.back} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Feather name="arrow-left" size={20} color="rgba(255,255,255,0.9)" />
          <Text style={s.backTxt}>Back</Text>
        </TouchableOpacity>

        <View style={s.modeBadge}>
          {isAI
            ? <Ionicons name="sparkles" size={13} color="#fff" style={{ marginRight: 5 }} />
            : <MaterialCommunityIcons name="brain" size={13} color="#fff" style={{ marginRight: 5 }} />
          }
          <Text style={s.modeBadgeTxt}>{isAI ? 'Gemini AI' : 'Prolog Logic'}</Text>
        </View>

        <Text style={s.headerTitle}>
          {loading ? 'Thinking...' : `${results.length} Courses\nRecommended`}
        </Text>
        <Text style={s.headerSub}>
          {isAI ? 'Powered by Gemini API' : 'Powered by Prolog Inference Engine'}
        </Text>
      </LinearGradient>

      {/* ── Stats card ─────────────────── */}
      {!loading && (
        <Animated.View style={[s.statsCard, { opacity: fadeAnim }]}>
          <View style={s.statItem}>
            <Text style={s.statNum}>{preferences.completedCourses.length}</Text>
            <Text style={s.statLbl}>Done</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={s.statNum}>{preferences.interests.length}</Text>
            <Text style={s.statLbl}>Interests</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <View style={[s.statDot, {
              backgroundColor: preferences.difficulty === 'Easy' ? '#7A9E7A'
                : preferences.difficulty === 'Medium' ? '#C4A060' : '#C47070'
            }]} />
            <Text style={s.statLbl}>{preferences.difficulty}</Text>
          </View>
        </Animated.View>
      )}

      {/* ── Loading ────────────────────── */}
      {loading ? (
        <View style={s.loadingWrap}>
          <View style={s.loadingCard}>
            <ActivityIndicator size="large" color={isAI ? '#C49494' : '#7A9E7A'} />
            <Text style={s.loadingTxt}>
              {isAI ? 'Gemini is thinking...' : 'Running Prolog rules...'}
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView style={s.list} contentContainerStyle={s.listContent} showsVerticalScrollIndicator={false}>
          {results.map((course, i) => (
            <Animated.View key={course.code} style={{ opacity: fadeAnim, transform: [{ translateY: slideAnims[i] }] }}>
              <RecommendationCard course={course} index={i} />
            </Animated.View>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#EFF4EF' },

  header: {
    paddingHorizontal: 22, paddingTop: 6, paddingBottom: 28,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18, shadowRadius: 16, elevation: 10,
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 8 },
  backTxt: { color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '600' },
  modeBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 14,
    paddingVertical: 6, borderRadius: 20, marginTop: 6, marginBottom: 12,
  },
  modeBadgeTxt: { color: '#fff', fontSize: 13, fontWeight: '700' },
  headerTitle: { color: '#fff', fontSize: 30, fontWeight: '800', letterSpacing: -0.5, lineHeight: 36 },
  headerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 6 },

  statsCard: {
    backgroundColor: '#fff', marginHorizontal: 20, marginTop: -16,
    borderRadius: 20, padding: 18, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-around',
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 5, zIndex: 10,
  },
  statItem: { alignItems: 'center', flex: 1 },
  statNum: { fontSize: 24, fontWeight: '800', color: '#2E3D2E' },
  statDot: { width: 16, height: 16, borderRadius: 8, marginBottom: 2 },
  statLbl: { fontSize: 12, color: '#7A8A7A', fontWeight: '500', marginTop: 2 },
  statDivider: { width: 1, height: 32, backgroundColor: '#D4E0D4' },

  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingCard: {
    backgroundColor: '#fff', borderRadius: 24, padding: 36,
    alignItems: 'center', marginHorizontal: 50,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07, shadowRadius: 14, elevation: 5,
  },
  loadingTxt: { marginTop: 16, fontSize: 14, color: '#7A8A7A', fontWeight: '600', textAlign: 'center' },

  list: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingTop: 20 },
});
