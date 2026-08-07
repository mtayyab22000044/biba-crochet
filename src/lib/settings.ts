import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { WHATSAPP_NUMBER, type ShopSettings } from "@/lib/shop";

export const FALLBACK_SETTINGS: ShopSettings = {
  whatsapp_number: WHATSAPP_NUMBER,
  jazzcash_account_name: "Biba Crochet",
  jazzcash_account_number: "",
  easypaisa_account_name: "Biba Crochet",
  easypaisa_account_number: "",
  shipping_fee: 250,
  sale_start_date: new Date().toISOString(),
  sale_end_date: new Date().toISOString(),
  max_discount: 45,
  sale_enabled: false,
};

export function useShopSettings() {
  return useQuery({
    queryKey: ["shop-settings"],
    staleTime: 60_000,
    queryFn: async (): Promise<ShopSettings> => {
      const { data, error } = await supabase.rpc("get_public_shop_settings");
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) return FALLBACK_SETTINGS;
      return {
        ...row,
        shipping_fee: Number(row.shipping_fee),
      } as ShopSettings;
    },
  });
}
