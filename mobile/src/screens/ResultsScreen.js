import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import RecommendationCard from "../components/RecommendationCard";
import {
  getRecommendationsProlog,
  getRecommendationsAI,
} from "../services/api";

export default function ResultsScreen({ route, navigation }) {
  const { mode, preferences } = route.params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnimsRef = useRef([]);
  const isAI = mode === "ai";
  const [exactMatch, setExactMatch] = useState(true);
  const bannerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // Build the request body matching backend's StudentInputSerializer
        const body = {
          completed_courses: preferences.completedCourses, // prolog_id[]
          difficulty_preference: preferences.difficulty, // 'easy' | 'medium' | 'hard'
          interests: preferences.interests, // topic id[]
        };

        let data;
        let isExact = true; // Assume exact match until we see otherwise

        if (isAI) {
          const res = await getRecommendationsAI(body);
          isExact = res.exact_match !== false;
          // AI returns: { recommendations: [{ code, name, topic, reason }] }
          // Normalize to a common shape
          data = (res.recommendations || []).map((r) => ({
            name: r.name,
            code: r.code,
            difficulty: r.difficulty || preferences.difficulty, // AI may not return difficulty
            reason: r.reason || "",
            topic: r.topic || "",
            prerequisites: [], // AI doesn't return prereqs
            isAI: true,
          }));
        } else {
          const res = await getRecommendationsProlog(body);
          isExact = res.exact_match !== false;
          // Prolog returns: { recommendations: [{ prolog_id, code, name, year, semester, credit_hrs, difficulty, is_elective, topic: {id, display_name}, prerequisites: [...] }] }
          data = (res.recommendations || []).map((r) => ({
            name: r.name,
            code: r.code,
            difficulty: r.difficulty || "medium",
            reason: "", // Prolog doesn't return reasons — card will show topic instead
            topic: r.topic?.display_name || "",
            prerequisites: (r.prerequisites || []).map((p) => p.name),
            isAI: false,
          }));
        }

        if (cancelled) return;
        setResults(data);
        setExactMatch(isExact);

        // Create slide anims for each result
        slideAnimsRef.current = data.map(() => new Animated.Value(50));

        // Animate in
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }).start();
        if (!isExact) {
          Animated.timing(bannerAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }).start();
        }
        Animated.stagger(
          90,
          slideAnimsRef.current.map((anim) =>
            Animated.timing(anim, {
              toValue: 0,
              duration: 380,
              useNativeDriver: true,
            }),
          ),
        ).start();
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Theme-matched gradients: dusty rose for AI, sage green for Prolog
  const gradientColors = isAI
    ? ["#C49494", "#7A4A4A"] // dusty rose → pinkDark
    : ["#7A9E7A", "#4A6B4A"]; // sage → sageDark

  const difficultyLabel =
    preferences.difficulty.charAt(0).toUpperCase() +
    preferences.difficulty.slice(1);
  return (
    <SafeAreaView style={s.root}>
      {/* ── Header ─────────────────────── */}
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.header}
      >
        <TouchableOpacity
          style={s.back}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={20} color="rgba(255,255,255,0.9)" />
          <Text style={s.backTxt}>Back</Text>
        </TouchableOpacity>

        <View style={s.modeBadge}>
          {isAI ? (
            <Ionicons
              name="sparkles"
              size={13}
              color="#fff"
              style={{ marginRight: 5 }}
            />
          ) : (
            <MaterialCommunityIcons
              name="brain"
              size={13}
              color="#fff"
              style={{ marginRight: 5 }}
            />
          )}
          <Text style={s.modeBadgeTxt}>
            {isAI ? "Gemini AI" : "Prolog Logic"}
          </Text>
        </View>

        <Text style={s.headerTitle}>
          {loading
            ? "Thinking..."
            : error
              ? "Oops!"
              : `${results.length} Courses\nRecommended`}
        </Text>
        <Text style={s.headerSub}>
          {isAI
            ? "Powered by Gemini API"
            : "Powered by Prolog Inference Engine"}
        </Text>
      </LinearGradient>

      {/* ── Stats card ─────────────────── */}
      {!loading && !error && (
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
            <View
              style={[
                s.statDot,
                {
                  backgroundColor:
                    preferences.difficulty === "easy"
                      ? "#7A9E7A"
                      : preferences.difficulty === "medium"
                        ? "#C4A060"
                        : "#C47070",
                },
              ]}
            />
            <Text style={s.statLbl}>
              {preferences.difficulty.charAt(0).toUpperCase() +
                preferences.difficulty.slice(1)}
            </Text>
          </View>
        </Animated.View>
      )}

      {/* ── Non-exact match banner ─────── */}
      {!loading && !error && !exactMatch && results.length > 0 && (
        <Animated.View style={[s.bannerWrap, { opacity: bannerAnim }]}>
          <View style={s.banner}>
            <View style={s.bannerIconWrap}>
              <Ionicons name="information-circle" size={22} color="#C4A060" />
            </View>
            <View style={s.bannerBody}>
              <Text style={s.bannerTitle}>Relaxed Match</Text>
              <Text style={s.bannerMsg}>
                No courses matched your preference exactly. Showing all courses
                you meet the prerequisites for.
              </Text>
            </View>
          </View>
        </Animated.View>
      )}

      {/* ── Loading ────────────────────── */}
      {loading ? (
        <View style={s.loadingWrap}>
          <View style={s.loadingCard}>
            <ActivityIndicator
              size="large"
              color={isAI ? "#C49494" : "#7A9E7A"}
            />
            <Text style={s.loadingTxt}>
              {isAI ? "Gemini is thinking..." : "Running Prolog rules..."}
            </Text>
          </View>
        </View>
      ) : error ? (
        /* ── Error ─────────────────────── */
        <View style={s.loadingWrap}>
          <View style={s.errorCard}>
            <Feather name="alert-circle" size={36} color="#C47070" />
            <Text style={s.errorTitle}>Something went wrong</Text>
            <Text style={s.errorMsg}>{error}</Text>
            <TouchableOpacity
              style={s.retryBtn}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}
            >
              <Feather
                name="arrow-left"
                size={14}
                color="#fff"
                style={{ marginRight: 6 }}
              />
              <Text style={s.retryTxt}>Go Back & Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : results.length === 0 ? (
        /* ── Empty state ───────────────── */
        <View style={s.loadingWrap}>
          <View style={s.emptyCard}>
            <Ionicons name="search-outline" size={40} color="#7A8A7A" />
            <Text style={s.emptyTitle}>No recommendations</Text>
            <Text style={s.emptyMsg}>
              Try adjusting your difficulty preference or selecting different
              interests.
            </Text>
          </View>
        </View>
      ) : (
        /* ── Results list ──────────────── */
        <ScrollView
          style={s.list}
          contentContainerStyle={s.listContent}
          showsVerticalScrollIndicator={false}
        >
          {results.map((course, i) => (
            <Animated.View
              key={course.code + i}
              style={{
                opacity: fadeAnim,
                transform: [
                  {
                    translateY:
                      slideAnimsRef.current[i] || new Animated.Value(0),
                  },
                ],
              }}
            >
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
  root: { flex: 1, backgroundColor: "#EFF4EF" },

  header: {
    paddingHorizontal: 22,
    paddingTop: 6,
    paddingBottom: 28,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 10,
  },
  back: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingVertical: 8,
  },
  backTxt: { color: "rgba(255,255,255,0.9)", fontSize: 15, fontWeight: "600" },
  modeBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 6,
    marginBottom: 12,
  },
  modeBadgeTxt: { color: "#fff", fontSize: 13, fontWeight: "700" },
  headerTitle: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  headerSub: { color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 6 },

  statsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginTop: -16,
    borderRadius: 20,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    zIndex: 10,
  },
  statItem: { alignItems: "center", flex: 1 },
  statNum: { fontSize: 24, fontWeight: "800", color: "#2E3D2E" },
  statDot: { width: 16, height: 16, borderRadius: 8, marginBottom: 2 },
  statLbl: { fontSize: 12, color: "#7A8A7A", fontWeight: "500", marginTop: 2 },
  statDivider: { width: 1, height: 32, backgroundColor: "#D4E0D4" },

  // ── Non-exact match banner ──
  bannerWrap: {
    marginHorizontal: 20,
    marginTop: 12,
  },
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FDF6E8",
    borderWidth: 1.5,
    borderColor: "#E8D0A0",
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  bannerIconWrap: {
    marginTop: 1,
  },
  bannerBody: { flex: 1 },
  bannerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#6B4A10",
    marginBottom: 4,
    letterSpacing: 0.1,
  },
  bannerMsg: {
    fontSize: 12,
    color: "#8A6A30",
    lineHeight: 18,
  },
  bannerBold: {
    fontWeight: "700",
    color: "#6B4A10",
  },

  loadingWrap: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 36,
    alignItems: "center",
    marginHorizontal: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 5,
  },
  loadingTxt: {
    marginTop: 16,
    fontSize: 14,
    color: "#7A8A7A",
    fontWeight: "600",
    textAlign: "center",
  },

  // ── Error card ──
  errorCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 30,
    alignItems: "center",
    marginHorizontal: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 5,
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#2E3D2E",
    marginTop: 14,
  },
  errorMsg: {
    fontSize: 13,
    color: "#7A8A7A",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#C47070",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 18,
  },
  retryTxt: { color: "#fff", fontSize: 14, fontWeight: "700" },

  // ── Empty state ──
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 30,
    alignItems: "center",
    marginHorizontal: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 5,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#2E3D2E",
    marginTop: 14,
  },
  emptyMsg: {
    fontSize: 13,
    color: "#7A8A7A",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 19,
  },

  list: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingTop: 20 },
});
