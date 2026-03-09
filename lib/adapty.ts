import { Platform } from "react-native";

let AdapteSDK: any = null;
let isInitialized = false;
let isDev = false;
let isAvailable = false;

// Initialize Adapty SDK
export async function initializeAdapty(): Promise<void> {
  if (isInitialized) return;

  isDev = __DEV__ || process.env.NODE_ENV === "development";
  const publicKey = process.env.EXPO_PUBLIC_ADAPTY_PUBLIC_KEY;

  if (!publicKey) {
    console.log("[Adapty] Public key not configured - using mock SDK");
    isInitialized = true;
    isAvailable = false;
    return;
  }

  // Web and dev don't use native Adapty
  if (Platform.OS === "web" || isDev) {
    console.log("[Adapty] Dev/web mode - using mock SDK");
    isInitialized = true;
    isAvailable = false;
    return;
  }

  try {
    const { Adapty } = await import("react-native-adapty");
    AdapteSDK = Adapty;
    await Adapty.activate(publicKey, {
      customerUserId: null,
      observerMode: false,
      logLevel: "verbose",
    });
    isAvailable = true;
    console.log("[Adapty] Initialized successfully");
  } catch (err) {
    console.warn("[Adapty] Initialization failed - using mock SDK:", err);
    isAvailable = false;
  } finally {
    isInitialized = true;
  }
}

// Get available products
export async function getProducts() {
  if (!isAvailable || !AdapteSDK) {
    return mockProducts();
  }

  try {
    const paywall = await AdapteSDK.getPaywall("textcoach_pro");
    if (!paywall) return mockProducts();
    return paywall.products || mockProducts();
  } catch (err) {
    console.warn("[Adapty] Failed to fetch products:", err);
    return mockProducts();
  }
}

// Make purchase
export async function makePurchase(productId: string): Promise<boolean> {
  if (!isAvailable || !AdapteSDK) {
    // Dev/mock mode - simulate successful purchase
    console.log("[Adapty] Mock purchase:", productId);
    return true;
  }

  try {
    const paywall = await AdapteSDK.getPaywall("textcoach_pro");
    if (!paywall) return false;

    const product = paywall.products.find((p: any) => p.vendorProductId === productId);
    if (!product) return false;

    await AdapteSDK.makePurchase(product);
    return true;
  } catch (err) {
    console.warn("[Adapty] Purchase failed:", err);
    return false;
  }
}

// Restore purchases
export async function restorePurchases(): Promise<boolean> {
  if (!isAvailable || !AdapteSDK) {
    console.log("[Adapty] Mock restore purchases");
    return false;
  }

  try {
    await AdapteSDK.restorePurchases();
    return true;
  } catch (err) {
    console.warn("[Adapty] Restore failed:", err);
    return false;
  }
}

// Check if user has active subscription
export async function hasActiveSubscription(): Promise<boolean> {
  if (!isAvailable || !AdapteSDK) {
    return false;
  }

  try {
    const profile = await AdapteSDK.getProfile();
    return profile?.subscriptions?.textcoach_pro?.isActive ?? false;
  } catch (err) {
    console.warn("[Adapty] Failed to check subscription:", err);
    return false;
  }
}

// Mock products for dev/web
function mockProducts() {
  return [
    {
      vendorProductId: "textcoach_weekly",
      localizedTitle: "Weekly",
      localizedPrice: "$6.99",
      subscriptionPeriod: "P1W",
    },
    {
      vendorProductId: "textcoach_monthly",
      localizedTitle: "Monthly",
      localizedPrice: "$14.99",
      subscriptionPeriod: "P1M",
    },
    {
      vendorProductId: "textcoach_yearly",
      localizedTitle: "Yearly",
      localizedPrice: "$69.99",
      subscriptionPeriod: "P1Y",
    },
  ];
}
