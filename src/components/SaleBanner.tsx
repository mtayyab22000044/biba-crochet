import { Link } from "@tanstack/react-router";
import { Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Countdown } from "@/components/Countdown";
import { useShopSettings } from "@/lib/settings";
import { isSaleLive } from "@/lib/shop";

const DISMISS_KEY = "biba-sale-banner-dismissed";

export function SaleBanner() {
  const { data: settings } = useShopSettings();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(window.sessionStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  if (!settings || !isSaleLive(settings) || dismissed) return null;

  return (
    <div className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="pointer-events-none absolute inset-0 opacity-25 [background:repeating-linear-gradient(135deg,transparent_0_14px,currentColor_14px_15px)]" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-5 py-3 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="flex flex-wrap items-center justify-center gap-2 text-sm font-medium">
          <Sparkles className="size-4 animate-soft-pulse" aria-hidden />
          <span>
            Independence Day Sale — up to {settings.max_discount}% off handmade crochet 🇵🇰
          </span>
          <Link
            to="/sale"
            className="rounded-full bg-primary-foreground/15 px-3 py-1 text-xs underline-offset-2 hover:underline"
          >
            Shop the sale
          </Link>
        </p>
        <div className="flex items-center gap-3">
          <Countdown endDate={settings.sale_end_date} />
          <button
            type="button"
            aria-label="Dismiss sale banner"
            onClick={() => {
              window.sessionStorage.setItem(DISMISS_KEY, "1");
              setDismissed(true);
            }}
            className="rounded-full p-1 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
