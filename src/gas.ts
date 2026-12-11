export type GasProvider = "SNGPL" | "SSGC";
export type GasConsumerCategory = "protected" | "non-protected";

export interface GasTariffSlab {
  label: string;
  minHm3: number;
  maxHm3: number | null;
  ratePerMmbtu: number;
}

export const PROTECTED_GAS_SLABS: GasTariffSlab[] = [
  { label: "Up to 0.25 hm³", minHm3: 0, maxHm3: 0.25, ratePerMmbtu: 200 },
  { label: "0.25 – 0.50 hm³", minHm3: 0.25, maxHm3: 0.5, ratePerMmbtu: 250 },
  { label: "0.50 – 0.60 hm³", minHm3: 0.5, maxHm3: 0.6, ratePerMmbtu: 300 },
  { label: "0.60 – 0.90 hm³", minHm3: 0.6, maxHm3: 0.9, ratePerMmbtu: 350 },
];

export const NON_PROTECTED_GAS_SLABS: GasTariffSlab[] = [
  { label: "Up to 0.25 hm³", minHm3: 0, maxHm3: 0.25, ratePerMmbtu: 500 },
  { label: "0.25 – 0.60 hm³", minHm3: 0.25, maxHm3: 0.6, ratePerMmbtu: 850 },
  { label: "0.60 – 1.00 hm³", minHm3: 0.6, maxHm3: 1.0, ratePerMmbtu: 1250 },
  { label: "1.00 – 1.50 hm³", minHm3: 1.0, maxHm3: 1.5, ratePerMmbtu: 1450 },
  { label: "1.50 – 2.00 hm³", minHm3: 1.5, maxHm3: 2.0, ratePerMmbtu: 1900 },
  { label: "2.00 – 3.00 hm³", minHm3: 2.0, maxHm3: 3.0, ratePerMmbtu: 3300 },
  { label: "3.00 – 4.00 hm³", minHm3: 3.0, maxHm3: 4.0, ratePerMmbtu: 3800 },
  { label: "Above 4.00 hm³", minHm3: 4.0, maxHm3: null, ratePerMmbtu: 4200 },
];

export const GAS_MMBTU_PER_HM3_AT_1000_GCV = 3.5315;
export const GAS_METER_RENT_PKR = 40;
export const GAS_GST_RATE = 0.18;

export interface GasBillInput {
  hm3: number;
  category: GasConsumerCategory;
  gcv?: number;
  provider?: GasProvider;
}

export interface GasBandBreakdown {
  label: string;
  hm3: number;
  mmbtu: number;
  ratePerMmbtu: number;
  amount: number;
}

export interface GasBillResult {
  provider: GasProvider;
  hm3: number;
  gcv: number;
  mmbtu: number;
  requestedCategory: GasConsumerCategory;
  effectiveCategory: GasConsumerCategory;
  categoryWarning: string | null;
  activeSlabLabel: string;
  precedingSlabBenefitApplied: boolean;
  bands: GasBandBreakdown[];
  gasCharges: number;
  fixedCharge: number;
  meterRent: number;
  subtotalBeforeGst: number;
  gst: number;
  totalBill: number;
  effectiveRatePerHm3: number;
}

export function calculatePakistanGasBill(input: GasBillInput): GasBillResult {
  const provider: GasProvider = input.provider ?? "SNGPL";
  const hm3 = Math.max(0, Number.isFinite(input.hm3) ? input.hm3 : 0);
  const gcv = Math.min(1200, Math.max(800, Number.isFinite(input.gcv ?? 1000) ? (input.gcv ?? 1000) : 1000));
  const requestedCategory = input.category;

  let effectiveCategory: GasConsumerCategory = requestedCategory;
  let categoryWarning: string | null = null;

  if (requestedCategory === "protected" && hm3 > 0.9) {
    effectiveCategory = "non-protected";
    categoryWarning =
      "Protected status applies only to domestic consumers whose average winter consumption (Nov–Feb) stays at or below 0.90 hm³/month. Consumption above 0.90 hm³ is billed under Non-Protected slabs.";
  }

  const mmbtuFactor = GAS_MMBTU_PER_HM3_AT_1000_GCV * (gcv / 1000);
  const mmbtu = Number((hm3 * mmbtuFactor).toFixed(4));

  const slabs = effectiveCategory === "protected" ? PROTECTED_GAS_SLABS : NON_PROTECTED_GAS_SLABS;

  const fixedCharge =
    effectiveCategory === "protected"
      ? 600
      : hm3 > 1.5
      ? 3000
      : 1500;

  const meterRent = GAS_METER_RENT_PKR;
  const bands: GasBandBreakdown[] = [];
  let activeSlabLabel = slabs[0].label;
  let precedingSlabBenefitApplied = false;
  let gasChargesRaw = 0;

  if (hm3 > 0) {
    const activeIdx = slabs.findIndex((s) => s.maxHm3 === null || hm3 <= s.maxHm3);
    const idx = activeIdx === -1 ? slabs.length - 1 : activeIdx;
    const activeSlab = slabs[idx];
    activeSlabLabel = activeSlab.label;

    if (effectiveCategory === "non-protected" && hm3 > 4.0) {
      // Above 4.00 hm³: no preceding-slab benefit; entire volume billed at top slab rate
      const amount = mmbtu * activeSlab.ratePerMmbtu;
      gasChargesRaw = amount;
      bands.push({
        label: `${activeSlab.label} (Full Volume)`,
        hm3: Number(hm3.toFixed(3)),
        mmbtu,
        ratePerMmbtu: activeSlab.ratePerMmbtu,
        amount: Math.round(amount),
      });
    } else if (idx === 0) {
      const amount = mmbtu * activeSlab.ratePerMmbtu;
      gasChargesRaw = amount;
      bands.push({
        label: activeSlab.label,
        hm3: Number(hm3.toFixed(3)),
        mmbtu,
        ratePerMmbtu: activeSlab.ratePerMmbtu,
        amount: Math.round(amount),
      });
    } else {
      // One-preceding-slab benefit rule
      precedingSlabBenefitApplied = true;
      const prevSlab = slabs[idx - 1];
      const prevBoundaryHm3 = prevSlab.maxHm3 ?? 0;
      const excessHm3 = Math.max(0, hm3 - prevBoundaryHm3);

      const prevMmbtu = prevBoundaryHm3 * mmbtuFactor;
      const excessMmbtu = excessHm3 * mmbtuFactor;

      const prevAmount = prevMmbtu * prevSlab.ratePerMmbtu;
      const excessAmount = excessMmbtu * activeSlab.ratePerMmbtu;
      gasChargesRaw = prevAmount + excessAmount;

      bands.push({
        label: `Preceding Slab Benefit (${prevSlab.label})`,
        hm3: Number(prevBoundaryHm3.toFixed(3)),
        mmbtu: Number(prevMmbtu.toFixed(4)),
        ratePerMmbtu: prevSlab.ratePerMmbtu,
        amount: Math.round(prevAmount),
      });
      bands.push({
        label: `Current Slab (${activeSlab.label})`,
        hm3: Number(excessHm3.toFixed(3)),
        mmbtu: Number(excessMmbtu.toFixed(4)),
        ratePerMmbtu: activeSlab.ratePerMmbtu,
        amount: Math.round(excessAmount),
      });
    }
  }

  const gasCharges = Math.round(gasChargesRaw);
  const subtotalBeforeGst = gasCharges + fixedCharge + meterRent;
  const gst = Math.round(subtotalBeforeGst * GAS_GST_RATE);
  const totalBill = subtotalBeforeGst + gst;
  const effectiveRatePerHm3 = hm3 > 0 ? Math.round(totalBill / hm3) : 0;

  return {
    provider,
    hm3,
    gcv,
    mmbtu,
    requestedCategory,
    effectiveCategory,
    categoryWarning,
    activeSlabLabel,
    precedingSlabBenefitApplied,
    bands,
    gasCharges,
    fixedCharge,
    meterRent,
    subtotalBeforeGst,
    gst,
    totalBill,
    effectiveRatePerHm3,
  };
}
