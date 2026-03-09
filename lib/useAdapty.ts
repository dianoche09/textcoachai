import { useState, useEffect } from "react";
import { initializeAdapty, getProducts, makePurchase, restorePurchases } from "./adapty";
import { Alert, Platform } from "react-native";

export interface AdaptyProduct {
  vendorProductId: string;
  localizedTitle: string;
  localizedPrice: string;
  subscriptionPeriod: string;
}

interface UseAdaptyReturn {
  products: AdaptyProduct[];
  isLoading: boolean;
  isPurchasing: boolean;
  purchase: (productId: string) => Promise<boolean>;
  restore: () => Promise<void>;
}

export function useAdapty(): UseAdaptyReturn {
  const [products, setProducts] = useState<AdaptyProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        await initializeAdapty();
        const prods = await getProducts();
        setProducts(prods);
      } catch (err) {
        console.warn("[useAdapty] Load failed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const purchase = async (productId: string): Promise<boolean> => {
    setIsPurchasing(true);
    try {
      const success = await makePurchase(productId);
      if (!success) {
        if (Platform.OS !== "web") {
          Alert.alert("Purchase Failed", "Unable to complete purchase. Please try again.");
        }
      }
      return success;
    } catch (err) {
      console.error("[useAdapty] Purchase error:", err);
      if (Platform.OS !== "web") {
        Alert.alert("Error", "An error occurred during purchase.");
      }
      return false;
    } finally {
      setIsPurchasing(false);
    }
  };

  const restore = async () => {
    try {
      const success = await restorePurchases();
      if (Platform.OS !== "web") {
        Alert.alert("Restore Purchases", success ? "Purchases restored!" : "No purchases found.");
      }
    } catch (err) {
      console.error("[useAdapty] Restore error:", err);
      if (Platform.OS !== "web") {
        Alert.alert("Error", "An error occurred during restore.");
      }
    }
  };

  return {
    products,
    isLoading,
    isPurchasing,
    purchase,
    restore,
  };
}
