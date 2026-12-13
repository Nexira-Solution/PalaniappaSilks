const TAX_TYPES = new Set(['percentage', 'fixed']);

export class TaxCalculationError extends Error {}

export const roundCurrency = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export function summarizeTaxLines(lines) {
  const totals = lines.reduce(
    (sum, line) => {
      sum.baseAmount += Number(line.basePrice) * Number(line.qty);
      sum.taxAmount += Number(line.taxAmount) * Number(line.qty);
      sum.inclusiveAmount += Number(line.price) * Number(line.qty);
      return sum;
    },
    { baseAmount: 0, taxAmount: 0, inclusiveAmount: 0 }
  );
  return Object.fromEntries(
    Object.entries(totals).map(([key, value]) => [key, roundCurrency(value)])
  );
}

export function calculateTaxBreakdown(items, settings) {
  if (items.some((item) => !item || typeof item !== 'object' || Array.isArray(item))) {
    throw new TaxCalculationError('Each item must be a valid product line');
  }

  const lines = items.map((item) => {
    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new TaxCalculationError('Item quantity must be at least one');
    }

    const tax = calculateInclusiveTax(item.price, settings);
    return {
      key: String(item.key || ''),
      qty,
      price: tax.inclusivePrice,
      basePrice: tax.basePrice,
      taxAmount: tax.taxAmount,
      taxType: tax.taxType,
      taxPercentage: tax.taxPercentage,
      fixedTaxAmount: tax.fixedTaxAmount,
      baseTotal: roundCurrency(tax.basePrice * qty),
      taxTotal: roundCurrency(tax.taxAmount * qty),
      inclusiveTotal: roundCurrency(tax.inclusivePrice * qty),
    };
  });

  const totals = summarizeTaxLines(lines);
  return { lines, ...totals, taxSettings: getTaxSettingsSnapshot(settings) };
}

export function getTaxSettingsSnapshot(settings = {}) {
  const calculationType = TAX_TYPES.has(settings.taxCalculationType)
    ? settings.taxCalculationType
    : 'percentage';
  const rawPercentage = settings.taxPercentage == null ? 0 : Number(settings.taxPercentage);
  const rawFixedAmount = settings.taxAmount == null ? 0 : Number(settings.taxAmount);
  const percentage = Number.isFinite(rawPercentage) ? roundCurrency(rawPercentage) : rawPercentage;
  const fixedAmount = Number.isFinite(rawFixedAmount) ? roundCurrency(rawFixedAmount) : rawFixedAmount;

  return {
    enabled: settings.taxEnabled === true,
    calculationType,
    percentage: calculationType === 'percentage' ? percentage : 0,
    fixedAmount: calculationType === 'fixed' ? fixedAmount : 0,
  };
}

export function calculateInclusiveTax(inclusivePrice, settings = {}) {
  const price = Number(inclusivePrice);
  if (!Number.isFinite(price) || price < 0) {
    throw new TaxCalculationError('Product price must be a non-negative amount');
  }

  const roundedPrice = roundCurrency(price);
  if (settings.taxEnabled === true && !TAX_TYPES.has(settings.taxCalculationType || 'percentage')) {
    throw new TaxCalculationError('Tax calculation type must be percentage or fixed');
  }
  const snapshot = getTaxSettingsSnapshot(settings);
  if (!snapshot.enabled) {
    return {
      basePrice: roundedPrice,
      taxAmount: 0,
      inclusivePrice: roundedPrice,
      taxType: snapshot.calculationType,
      taxPercentage: snapshot.percentage,
      fixedTaxAmount: snapshot.fixedAmount,
    };
  }

  if (snapshot.calculationType === 'percentage') {
    if (!Number.isFinite(snapshot.percentage) || snapshot.percentage < 0 || snapshot.percentage > 100) {
      throw new TaxCalculationError('Tax percentage must be between 0 and 100');
    }

    const basePrice = roundCurrency(roundedPrice / (1 + snapshot.percentage / 100));
    return {
      basePrice,
      taxAmount: roundCurrency(roundedPrice - basePrice),
      inclusivePrice: roundedPrice,
      taxType: 'percentage',
      taxPercentage: snapshot.percentage,
      fixedTaxAmount: 0,
    };
  }

  if (!Number.isFinite(snapshot.fixedAmount) || snapshot.fixedAmount < 0) {
    throw new TaxCalculationError('Tax amount must be a non-negative amount');
  }
  if (snapshot.fixedAmount > roundedPrice) {
    throw new TaxCalculationError('Configured tax amount cannot exceed the product price');
  }

  const taxAmount = roundCurrency(snapshot.fixedAmount);
  return {
    basePrice: roundCurrency(roundedPrice - taxAmount),
    taxAmount,
    inclusivePrice: roundedPrice,
    taxType: 'fixed',
    taxPercentage: 0,
    fixedTaxAmount: taxAmount,
  };
}
