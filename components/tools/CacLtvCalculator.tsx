"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Copy, Gauge } from "lucide-react";
import { CAC_LTV_PRESETS } from "@/lib/templates-data";
import { useCopyFeedback } from "@/components/tools/useCopyFeedback";

function formatToman(value: number) {
  if (!Number.isFinite(value)) return "۰";
  return Math.round(value).toLocaleString("fa-IR");
}

function formatRatio(value: number) {
  if (!Number.isFinite(value)) return "۰";
  return value.toLocaleString("fa-IR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

/**
 * Interactive CAC / LTV / Churn / Payback calculator in Iranian Toman.
 */
export default function CacLtvCalculator() {
  const [arpuInput, setArpuInput] = useState<string>("850000");
  const [churnInput, setChurnInput] = useState<string>("5");
  const [cacInput, setCacInput] = useState<string>("4200000");
  const [marginInput, setMarginInput] = useState<string>("100");
  const { copied, copy } = useCopyFeedback("tool_cac_ltv");

  const arpu = Math.max(0, Number(arpuInput) || 0);
  const churn = Math.max(0, Number(churnInput) || 0);
  const cac = Math.max(0, Number(cacInput) || 0);
  const margin = Math.min(100, Math.max(1, Number(marginInput) || 100));

  const metrics = useMemo(() => {
    const validChurn = churn > 0 && churn <= 100;
    const validInputs = arpu > 0 && validChurn && cac > 0;
    const monthlyGrossProfit = arpu * (margin / 100);
    const lifespanMonths = validChurn ? 100 / churn : 0;
    const ltv = validChurn ? monthlyGrossProfit * lifespanMonths : 0;
    const ratio = cac > 0 ? ltv / cac : 0;
    const paybackMonths = monthlyGrossProfit > 0 ? cac / monthlyGrossProfit : 0;

    let status: {
      level: "healthy" | "borderline" | "warning" | "invalid";
      label: string;
      headline: string;
      detail: string;
      bgClass: string;
      badgeClass: string;
    };

    if (!validInputs) {
      status = {
        level: "invalid",
        label: "نیازمند ورودی معتبر",
        headline: "مقادیر ARPU، نرخ ریزش (بین ۰ تا ۱۰۰٪) و CAC را وارد کنید",
        detail: "برای محاسبه دقیق اقتصاد واحد، هر سه ورودی اصلی باید بزرگ‌تر از صفر باشند.",
        bgClass: "bg-[#f5f5f5] text-black",
        badgeClass: "bg-black text-white",
      };
    } else if (ratio >= 3 && paybackMonths <= 12) {
      status = {
        level: "healthy",
        label: "وضعیت سالم (Healthy)",
        headline: "اقتصاد واحد پایدار است و جا برای مقیاس‌دهی جذب وجود دارد",
        detail:
          "نسبت LTV به CAC بالای ۳ و دوره بازگشت سرمایه قابل قبول است. می‌توانید بودجه جذب را با کنترل نرخ ریزش افزایش دهید.",
        bgClass: "bg-[#c8ff00] text-black",
        badgeClass: "bg-black text-[#c8ff00]",
      };
    } else if (ratio >= 1.5) {
      status = {
        level: "borderline",
        label: "وضعیت لب‌مرز (Borderline)",
        headline: "حاشیه امنیت پایین است و با افت ریزش یا افزایش هزینه تبلیغات شکننده می‌شود",
        detail:
          "پیش از افزایش هزینه بازاریابی، روی کاهش نرخ ریزش ماهانه (Retention) یا افزایش سبد خرید تمرکز کنید تا نسبت به بالای ۳ برسد.",
        bgClass: "bg-[#fef08a] text-black",
        badgeClass: "bg-black text-[#fef08a]",
      };
    } else {
      status = {
        level: "warning",
        label: "وضعیت هشدار (Warning)",
        headline: "هزینه جذب مشتری از ارزش بازگشتی آن بیشتر یا نزدیک به مرز زیان است",
        detail:
          "ادامه رشد در این وضعیت نقدینگی را می‌سوزاند. باید کانال‌های جذب کم‌هزینه‌تر، قیمت‌گذاری جدید یا بهبود فعال‌سازی اولویت اول شود.",
        bgClass: "bg-[#fecaca] text-black",
        badgeClass: "bg-[#991b1b] text-white",
      };
    }

    return {
      validInputs,
      lifespanMonths,
      ltv,
      ratio,
      paybackMonths,
      status,
    };
  }, [arpu, churn, cac, margin]);

  const telegramReport = useMemo(() => {
    return [
      "گزارش محاسبه اقتصاد واحد (CAC / LTV)",
      `میانگین درآمد ماهانه (ARPU): ${formatToman(arpu)} تومان`,
      `نرخ ریزش ماهانه (Churn): ${formatRatio(churn)}٪`,
      `هزینه جذب مشتری (CAC): ${formatToman(cac)} تومان`,
      `حاشیه سود ناخالص: ${margin.toLocaleString("fa-IR")}٪`,
      "",
      `ارزش طول عمر مشتری (LTV): ${formatToman(metrics.ltv)} تومان`,
      `نسبت LTV به CAC: ${formatRatio(metrics.ratio)}x`,
      `دوره بازگشت سرمایه (Payback): ${formatRatio(metrics.paybackMonths)} ماه`,
      `وضعیت تحلیل: ${metrics.status.label}`,
      "",
      "محاسبه‌شده با ابزار رایگان پازل (باشگاه مدیران محصول جوان): puzzleio.ir/tools/cac-ltv",
    ].join("\n");
  }, [arpu, churn, cac, margin, metrics]);

  function applyPreset(presetId: string) {
    const preset = CAC_LTV_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setArpuInput(String(preset.arpu));
    setChurnInput(String(preset.churn));
    setCacInput(String(preset.cac));
    setMarginInput(String(preset.margin));
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* سناریوهای آماده برای تست سریع */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="font-mono text-xs font-black uppercase tracking-wider text-neutral-600">
          سناریوهای آماده:
        </span>
        {CAC_LTV_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => applyPreset(preset.id)}
            className="border-2 border-black bg-white px-3.5 py-1.5 text-xs font-black text-black shadow-[3px_3px_0px_#000] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-[#c8ff00] hover:shadow-none"
            style={{ fontFamily: "var(--font-doran)" }}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ستون ورودی‌ها */}
        <div className="border-2 border-black bg-white p-5 shadow-[6px_6px_0px_#000] md:p-8 lg:col-span-5">
          <div className="mb-6 flex items-center justify-between border-b-2 border-black pb-3">
            <h2
              className="text-xl font-black text-black md:text-2xl"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              ورودی‌های مدل (تومان)
            </h2>
            <span className="bg-black px-2 py-0.5 font-mono text-[10px] font-bold text-[#c8ff00]">
              INPUTS
            </span>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="cac-arpu"
                className="mb-2 block text-sm font-black text-black"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                میانگین درآمد ماهانه هر کاربر (ARPU به تومان)
              </label>
              <input
                id="cac-arpu"
                type="number"
                min={0}
                step={50000}
                inputMode="numeric"
                dir="ltr"
                value={arpuInput}
                onChange={(e) => setArpuInput(e.target.value)}
                className="w-full border-2 border-black bg-[#fafafa] px-4 py-3 text-left font-mono text-base font-bold text-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c8ff00]"
              />
              <p className="mt-1.5 text-xs text-neutral-600" style={{ fontFamily: "var(--font-doran)" }}>
                معادل: {formatToman(arpu)} تومان در ماه
              </p>
            </div>

            <div>
              <label
                htmlFor="cac-churn"
                className="mb-2 block text-sm font-black text-black"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                نرخ ریزش ماهانه (Monthly Churn Rate به درصد)
              </label>
              <input
                id="cac-churn"
                type="number"
                min={0.1}
                max={100}
                step={0.5}
                inputMode="decimal"
                dir="ltr"
                value={churnInput}
                onChange={(e) => setChurnInput(e.target.value)}
                className="w-full border-2 border-black bg-[#fafafa] px-4 py-3 text-left font-mono text-base font-bold text-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c8ff00]"
              />
              <p className="mt-1.5 text-xs text-neutral-600" style={{ fontFamily: "var(--font-doran)" }}>
                طول عمر متوسط هر کاربر:{" "}
                {churn > 0 ? `${formatRatio(metrics.lifespanMonths)} ماه` : "نامشخص"}
              </p>
            </div>

            <div>
              <label
                htmlFor="cac-cost"
                className="mb-2 block text-sm font-black text-black"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                هزینه جذب هر مشتری (CAC به تومان)
              </label>
              <input
                id="cac-cost"
                type="number"
                min={0}
                step={100000}
                inputMode="numeric"
                dir="ltr"
                value={cacInput}
                onChange={(e) => setCacInput(e.target.value)}
                className="w-full border-2 border-black bg-[#fafafa] px-4 py-3 text-left font-mono text-base font-bold text-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c8ff00]"
              />
              <p className="mt-1.5 text-xs text-neutral-600" style={{ fontFamily: "var(--font-doran)" }}>
                معادل: {formatToman(cac)} تومان برای هر مشتری جدید
              </p>
            </div>

            <div>
              <label
                htmlFor="cac-margin"
                className="mb-2 block text-sm font-black text-black"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                حاشیه سود ناخالص (اختیاری، پیش‌فرض ۱۰۰٪)
              </label>
              <input
                id="cac-margin"
                type="number"
                min={1}
                max={100}
                step={5}
                inputMode="numeric"
                dir="ltr"
                value={marginInput}
                onChange={(e) => setMarginInput(e.target.value)}
                className="w-full border-2 border-black bg-[#fafafa] px-4 py-3 text-left font-mono text-base font-bold text-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c8ff00]"
              />
              <p className="mt-1.5 text-xs text-neutral-600" style={{ fontFamily: "var(--font-doran)" }}>
                در فروش کالا یا کمیسیون مارکت‌پلیس، حاشیه سود ناخالص عدد واقعی‌تری به شما می‌دهد.
              </p>
            </div>
          </div>
        </div>

        {/* ستون خروجی‌های لحظه‌ای */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border-2 border-black bg-white p-5 shadow-[5px_5px_0px_#000]">
              <span className="font-mono text-[10px] font-black uppercase tracking-widest text-neutral-500">
                LTV // ارزش طول عمر
              </span>
              <p
                className="mt-3 text-2xl font-black leading-tight text-black md:text-3xl"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                {formatToman(metrics.ltv)}
              </p>
              <span className="mt-1 block text-xs font-bold text-neutral-600" style={{ fontFamily: "var(--font-doran)" }}>
                تومان
              </span>
            </div>

            <div className="border-2 border-black bg-black p-5 text-white shadow-[5px_5px_0px_#000]">
              <span className="font-mono text-[10px] font-black uppercase tracking-widest text-[#c8ff00]">
                LTV : CAC // نسبت بازده
              </span>
              <p
                className="mt-3 text-3xl font-black leading-tight text-[#c8ff00] md:text-4xl"
                style={{ fontFamily: "var(--font-display)" }}
                dir="ltr"
              >
                {formatRatio(metrics.ratio)}x
              </p>
              <span className="mt-1 block text-xs font-bold text-white/70" style={{ fontFamily: "var(--font-doran)" }}>
                هدف استاندارد: بالای ۳x
              </span>
            </div>

            <div className="border-2 border-black bg-white p-5 shadow-[5px_5px_0px_#000]">
              <span className="font-mono text-[10px] font-black uppercase tracking-widest text-neutral-500">
                PAYBACK // بازگشت سرمایه
              </span>
              <p
                className="mt-3 text-2xl font-black leading-tight text-black md:text-3xl"
                style={{ fontFamily: "var(--font-doran)" }}
              >
                {formatRatio(metrics.paybackMonths)} ماه
              </p>
              <span className="mt-1 block text-xs font-bold text-neutral-600" style={{ fontFamily: "var(--font-doran)" }}>
                مدت جبران هزینه جذب
              </span>
            </div>
          </div>

          {/* تفسیر رنگی وضعیت */}
          <div className={`border-2 border-black p-6 shadow-[6px_6px_0px_#000] md:p-7 ${metrics.status.bgClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={`inline-flex items-center gap-2 border border-black px-3 py-1 text-xs font-black ${metrics.status.badgeClass}`} style={{ fontFamily: "var(--font-doran)" }}>
                {metrics.status.level === "healthy" ? (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                ) : metrics.status.level === "borderline" ? (
                  <Gauge className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{metrics.status.label}</span>
              </span>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest">
                UNIT ECONOMICS DIAGNOSTIC
              </span>
            </div>

            <h3
              className="mt-4 text-lg font-black leading-snug md:text-2xl"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              {metrics.status.headline}
            </h3>
            <p
              className="mt-2 text-sm leading-7 md:text-base md:leading-8"
              style={{ fontFamily: "var(--font-doran)" }}
            >
              {metrics.status.detail}
            </p>
          </div>

          {/* نوار فرمول و دکمه کپی گزارش تلگرام */}
          <div className="flex flex-col gap-4 border-2 border-black bg-white p-5 shadow-[5px_5px_0px_#000] sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs leading-6 text-neutral-700" style={{ fontFamily: "var(--font-doran)" }}>
              <strong className="block font-black text-black">فرمول محاسبه:</strong>
              <span>LTV = (ARPU × حاشیه سود) ÷ نرخ ریزش ماهانه</span>
            </div>

            <button
              type="button"
              onClick={() => copy(telegramReport)}
              className={`inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 border-2 border-black px-5 py-2.5 text-xs font-black transition-all shadow-[4px_4px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none md:text-sm ${
                copied
                  ? "bg-[#c8ff00] text-black"
                  : "bg-black text-white hover:bg-[#c8ff00] hover:text-black"
              }`}
              style={{ fontFamily: "var(--font-doran)" }}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                  <span>گزارش کپی شد!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>کپی گزارش برای تیم / تلگرام</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
