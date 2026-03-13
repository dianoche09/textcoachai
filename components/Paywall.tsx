import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Modal,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useAdapty, type AdaptyProduct } from "@/lib/useAdapty";
import * as WebBrowser from "expo-web-browser";
import { LEGAL_LINKS } from "@/constants/Legal";

const FEATURES = [
  "Unlimited AI writing suggestions",
  "Advanced tone improvement",
  "Grammar correction",
  "AI-powered coaching",
];

const PLAN_CONFIG: Record<string, { label: string; subtitle: string; badge?: string }> = {
  textcoach_weekly: { label: "Weekly Plan", subtitle: "Full access for 7 days" },
  textcoach_monthly: { label: "Monthly Plan", subtitle: "Save 46% - Most flexible" },
  textcoach_yearly: { label: "Yearly Plan (Best Value)", subtitle: "Save 81% - Best deal", badge: "BEST VALUE" },
};

interface PaywallProps {
  visible: boolean;
  onClose: () => void;
  onActivatePro: () => void;
}

export default function Paywall({ visible, onClose, onActivatePro }: PaywallProps) {
  const insets = useSafeAreaInsets();
  const { products, isLoading, isPurchasing, purchase, restore } = useAdapty();
  const [selectedProductId, setSelectedProductId] = useState<string>("textcoach_yearly");
  const logoTapCount = useRef(0);
  const logoTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const webTop = Platform.OS === "web" ? 67 : 0;
  const webBottom = Platform.OS === "web" ? 34 : 0;

  const handleLogoTap = () => {
    logoTapCount.current += 1;
    if (logoTapTimer.current) clearTimeout(logoTapTimer.current);
    if (logoTapCount.current >= 3) {
      logoTapCount.current = 0;
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onActivatePro();
    } else {
      logoTapTimer.current = setTimeout(() => {
        logoTapCount.current = 0;
      }, 1000);
    }
  };

  const handleContinue = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const success = await purchase(selectedProductId);
    if (success) {
      onActivatePro();
    }
  };

  const handleRestore = async () => {
    await restore();
  };

  const handleSelectPlan = (productId: string) => {
    setSelectedProductId(productId);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <View style={styles.root}>
        <LinearGradient
          colors={["#0F0A1A", "#1A1035", "#0D1B2A"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.closeRow, { paddingTop: insets.top + webTop + 12 }]}>
          <Pressable onPress={handleLogoTap} style={styles.logoArea}>
            <LinearGradient
              colors={["#A78BFA", "#7C3AED", "#4F46E5"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <Feather name="message-square" size={18} color="#fff" />
          </Pressable>
          <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={12}>
            <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
            <Feather name="x" size={16} color="rgba(255,255,255,0.6)" />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + webBottom + 24 }]}
        >
          <View style={styles.hero}>
            <Text style={styles.heroTitle}>TextCoach Premium</Text>
            <Text style={styles.heroSub}>Choose your plan</Text>
          </View>

          <View style={styles.featuresCard}>
            <BlurView intensity={15} tint="dark" style={StyleSheet.absoluteFill} />
            {FEATURES.map((f, i) => (
              <View key={i} style={[styles.featureRow, i < FEATURES.length - 1 && styles.featureRowBorder]}>
                <View style={styles.checkCircle}>
                  <Feather name="check" size={12} color="#A78BFA" />
                </View>
                <Text style={styles.featureText}>{f}</Text>
              </View>
            ))}
          </View>

          <View style={styles.planStack}>
            {products.length > 0 ? (
              products.map((product) => {
                const isSelected = selectedProductId === product.vendorProductId;
                const config = PLAN_CONFIG[product.vendorProductId] || { label: product.localizedTitle };

                const getPeriodLabel = (period: string) => {
                  const p = (period || "").toUpperCase();
                  if (p.includes("Y")) return "year";
                  if (p.includes("M")) return "month";
                  if (p.includes("W")) return "week";
                  return p.toLowerCase();
                };

                return (
                  <Pressable
                    key={product.vendorProductId}
                    onPress={() => handleSelectPlan(product.vendorProductId)}
                    style={[styles.planCard, isSelected && styles.planCardSelected]}
                  >
                    {isSelected && (
                      <LinearGradient
                        colors={["rgba(139,92,246,0.15)", "rgba(99,102,241,0.08)"]}
                        style={StyleSheet.absoluteFill}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      />
                    )}
                    <View style={styles.planLeft}>
                      <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                        {isSelected && <View style={styles.radioInner} />}
                      </View>
                      <View>
                        <Text style={[styles.planLabel, isSelected && styles.planLabelSelected]}>{config.label}</Text>
                        <Text style={styles.planSubtitle}>{config.subtitle}</Text>
                      </View>
                    </View>
                    <View style={styles.planRight}>
                      {config.badge && (
                        <View style={styles.bestBadge}>
                          <Text style={styles.bestBadgeText}>{config.badge}</Text>
                        </View>
                      )}
                      <View style={styles.planPriceRow}>
                        <Text style={[styles.planPrice, isSelected && styles.planPriceSelected]}>
                          {product.localizedPrice}
                        </Text>
                        <Text style={styles.planPeriod}>/{getPeriodLabel(product.subscriptionPeriod)}</Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })
            ) : (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#A78BFA" />
              </View>
            )}
          </View>

          <Pressable
            onPress={handleContinue}
            disabled={isPurchasing}
            style={({ pressed }) => [styles.ctaBtn, { opacity: isPurchasing || pressed ? 0.9 : 1 }]}
          >
            <LinearGradient
              colors={["#8B5CF6", "#6D28D9"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            {isPurchasing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Feather name="star" size={16} color="#fff" />
                <Text style={styles.ctaText}>Subscribe Now</Text>
              </>
            )}
          </Pressable>

          <Pressable onPress={handleRestore} style={styles.restoreBtn}>
            <Text style={styles.restoreText}>Restore Purchases</Text>
          </Pressable>

          <View style={styles.legalBlock}>
            <Text style={styles.legalInfoText}>
              Payment will be charged to your Apple ID account at confirmation of purchase. Subscriptions automatically renew unless cancelled at least 24 hours before the end of the current period. You can manage or cancel your subscription in your Apple ID account settings.
            </Text>
          </View>

          <View style={styles.legalLinksRow}>
            <Text
              style={styles.legalLink}
              onPress={() => WebBrowser.openBrowserAsync(LEGAL_LINKS.TERMS)}
            >
              Terms of Use
            </Text>
            <Text style={styles.legalDivider}>|</Text>
            <Text
              style={styles.legalLink}
              onPress={() => WebBrowser.openBrowserAsync(LEGAL_LINKS.PRIVACY)}
            >
              Privacy Policy
            </Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loadingContainer: {
    height: 200,
    alignItems: "center",
    justifyContent: "center",
  },
  closeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  logoArea: {
    width: 38,
    height: 38,
    borderRadius: 13,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  hero: {
    alignItems: "center",
    paddingVertical: 24,
    paddingBottom: 28,
  },
  heroLabel: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#A78BFA",
    letterSpacing: 2.5,
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 36,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: "#F0EEFF",
    letterSpacing: -1,
    textAlign: "center",
    lineHeight: 42,
  },
  heroTitleAccent: {
    color: "#A78BFA",
  },
  heroSub: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.4)",
    marginTop: 10,
    textAlign: "center",
  },
  featuresCard: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 13,
  },
  featureRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(139,92,246,0.15)",
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    fontSize: 13.5,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.75)",
    flex: 1,
  },
  planStack: {
    gap: 8,
    marginBottom: 20,
  },
  planCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.04)",
    overflow: "hidden",
  },
  planCardSelected: {
    borderColor: "rgba(139,92,246,0.5)",
    shadowColor: "#8B5CF6",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  planLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: {
    borderColor: "#A78BFA",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#A78BFA",
  },
  planLabel: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "rgba(255,255,255,0.6)",
  },
  planLabelSelected: {
    color: "#F0EEFF",
  },
  planSubtitle: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.3)",
    marginTop: 1,
  },
  planRight: {
    alignItems: "flex-end",
    gap: 4,
  },
  bestBadge: {
    backgroundColor: "rgba(139,92,246,0.25)",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.4)",
  },
  bestBadgeText: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#C4B5FD",
    letterSpacing: 0.5,
  },
  planPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 1,
  },
  planPrice: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: "rgba(255,255,255,0.5)",
  },
  planPriceSelected: {
    color: "#F0EEFF",
  },
  planPeriod: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.3)",
  },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 54,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 14,
  },
  ctaText: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#fff",
    letterSpacing: 0.2,
  },
  restoreBtn: {
    alignItems: "center",
    paddingVertical: 10,
  },
  restoreText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.35)",
  },
  legalBlock: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
  },
  legalInfoText: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.4)",
    textAlign: "center",
    lineHeight: 16,
  },
  legalLinksRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  legalLink: {
    color: "#A78BFA",
    textDecorationLine: "underline",
    fontSize: 12,
  },
  legalDivider: {
    color: "rgba(255,255,255,0.2)",
    fontSize: 12,
  },
});
