export type PropertyTaxRole = "buyer" | "seller" | "both";
export type PropertyFilerStatus = "filer" | "late-filer" | "non-filer";
export type PropertyProvince = "punjab" | "sindh" | "islamabad";

export interface PropertyTaxInput {
  propertyValue: number;
  role: PropertyTaxRole;
  filerStatus: PropertyFilerStatus;
  province: PropertyProvince;
  isOverseasNicop?: boolean;
}

export interface ProvincialDutyBreakdown {
  stampDutyRate: number;
  stampDuty: number;
  cvtRate: number;
  cvt: number;
  localTaxRate: number;
  localTax: number;
  registrationFee: number;
  registrationLabel: string;
  totalProvincialDuties: number;
}

export interface PropertyTaxResult {
  propertyValue: number;
  role: PropertyTaxRole;
  requestedStatus: PropertyFilerStatus;
  effectiveStatus: PropertyFilerStatus;
  isOverseasNicop: boolean;
  province: PropertyProvince;
  valueTierLabel: string;
  section236kRate: number;
  section236kTax: number;
  section236cRate: number;
  section236cTax: number;
  provincial: ProvincialDutyBreakdown;
  totalBuyerCost: number;
  totalSellerCost: number;
  combinedTransferCost: number;
  buyerSavingsVsNonFiler: number;
  sellerSavingsVsNonFiler: number;
}

function getSection236kRate(value: number, status: PropertyFilerStatus): number {
  if (status === "filer") return 1.25;
  if (status === "late-filer") {
    if (value <= 50_000_000) return 4.5;
    if (value <= 100_000_000) return 5.5;
    return 6.5;
  }
  // non-filer
  if (value <= 50_000_000) return 10.5;
  if (value <= 100_000_000) return 14.5;
  return 18.5;
}

function getSection236cRate(value: number, status: PropertyFilerStatus): number {
  if (status === "filer") return 2.75;
  if (status === "late-filer") {
    if (value <= 50_000_000) return 7.5;
    if (value <= 100_000_000) return 8.5;
    return 9.5;
  }
  // non-filer flat 11.5% across all tiers
  return 11.5;
}

function getValueTierLabel(value: number): string {
  if (value <= 50_000_000) return "Up to Rs. 50 Million (5 Crore)";
  if (value <= 100_000_000) return "Rs. 50 Million – Rs. 100 Million";
  return "Above Rs. 100 Million (10 Crore)";
}

function calculateProvincialDuties(
  value: number,
  province: PropertyProvince
): ProvincialDutyBreakdown {
  if (value <= 0) {
    return {
      stampDutyRate: 0,
      stampDuty: 0,
      cvtRate: 0,
      cvt: 0,
      localTaxRate: 0,
      localTax: 0,
      registrationFee: 0,
      registrationLabel: "None",
      totalProvincialDuties: 0,
    };
  }

  if (province === "punjab") {
    const stampDutyRate = 1;
    const cvtRate = 0;
    const localTaxRate = 1;
    const stampDuty = Math.round((value * stampDutyRate) / 100);
    const cvt = 0;
    const localTax = Math.round((value * localTaxRate) / 100);
    const plraFee = value > 3_000_000 ? Math.round(value * 0.001) : 0;
    const registrationFee = 1000 + plraFee;
    const registrationLabel =
      value > 3_000_000
        ? "Rs. 1,000 flat + 0.1% PLRA e-registration (> Rs. 3M)"
        : "Rs. 1,000 flat registration fee";

    return {
      stampDutyRate,
      stampDuty,
      cvtRate,
      cvt,
      localTaxRate,
      localTax,
      registrationFee,
      registrationLabel,
      totalProvincialDuties: stampDuty + cvt + localTax + registrationFee,
    };
  }

  if (province === "sindh") {
    const stampDutyRate = 2;
    const cvtRate = 2;
    const localTaxRate = 1;
    const stampDuty = Math.round((value * stampDutyRate) / 100);
    const cvt = Math.round((value * cvtRate) / 100);
    const localTax = Math.round((value * localTaxRate) / 100);
    const registrationFee = Math.round(value * 0.005);

    return {
      stampDutyRate,
      stampDuty,
      cvtRate,
      cvt,
      localTaxRate,
      localTax,
      registrationFee,
      registrationLabel: "0.5% Sindh registration fee",
      totalProvincialDuties: stampDuty + cvt + localTax + registrationFee,
    };
  }

  // Islamabad (ICT)
  const stampDutyRate = 1;
  const cvtRate = 2;
  const localTaxRate = 0;
  const stampDuty = Math.round((value * stampDutyRate) / 100);
  const cvt = Math.round((value * cvtRate) / 100);
  const localTax = 0;
  const registrationFee = Math.round(value * 0.01);

  return {
    stampDutyRate,
    stampDuty,
    cvtRate,
    cvt,
    localTaxRate,
    localTax,
    registrationFee,
    registrationLabel: "1% ICT registration / local transfer fee",
    totalProvincialDuties: stampDuty + cvt + localTax + registrationFee,
  };
}

export function calculatePakistanPropertyTax(
  input: PropertyTaxInput
): PropertyTaxResult {
  const propertyValue = Math.max(
    0,
    Number.isFinite(input.propertyValue) ? input.propertyValue : 0
  );
  const isOverseasNicop = Boolean(input.isOverseasNicop);
  const effectiveStatus: PropertyFilerStatus = isOverseasNicop
    ? "filer"
    : input.filerStatus;

  const section236kRate = getSection236kRate(propertyValue, effectiveStatus);
  const section236cRate = getSection236cRate(propertyValue, effectiveStatus);

  const section236kTax = Math.round((propertyValue * section236kRate) / 100);
  const section236cTax = Math.round((propertyValue * section236cRate) / 100);

  const nonFiler236kTax = Math.round(
    (propertyValue * getSection236kRate(propertyValue, "non-filer")) / 100
  );
  const nonFiler236cTax = Math.round(
    (propertyValue * getSection236cRate(propertyValue, "non-filer")) / 100
  );

  const provincial = calculateProvincialDuties(propertyValue, input.province);

  const totalBuyerCost = section236kTax + provincial.totalProvincialDuties;
  const totalSellerCost = section236cTax;
  const combinedTransferCost = totalBuyerCost + totalSellerCost;

  return {
    propertyValue,
    role: input.role,
    requestedStatus: input.filerStatus,
    effectiveStatus,
    isOverseasNicop,
    province: input.province,
    valueTierLabel: getValueTierLabel(propertyValue),
    section236kRate,
    section236kTax,
    section236cRate,
    section236cTax,
    provincial,
    totalBuyerCost,
    totalSellerCost,
    combinedTransferCost,
    buyerSavingsVsNonFiler: Math.max(0, nonFiler236kTax - section236kTax),
    sellerSavingsVsNonFiler: Math.max(0, nonFiler236cTax - section236cTax),
  };
}
