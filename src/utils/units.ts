import { MeasurementUnit } from '../types/product';

export function formatLength(mm: number, unit: MeasurementUnit): string {
  switch (unit) {
    case 'in': {
      const inches = mm / 25.4;
      const rounded = Math.round(inches * 10) / 10;
      return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}"`;
    }
    case 'cm': {
      const cm = mm / 10;
      const rounded = Math.round(cm * 10) / 10;
      return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)} cm`;
    }
    case 'mm':
    default:
      return `${Math.round(mm)} mm`;
  }
}

export function formatDualLength(mm: number, primary: MeasurementUnit): string {
  const main = formatLength(mm, primary);
  if (primary === 'in') {
    return `${main} (${formatLength(mm, 'cm')})`;
  }
  if (primary === 'cm') {
    return `${main} (${formatLength(mm, 'in')})`;
  }
  return `${main} (${formatLength(mm, 'in')})`;
}

/** Storefront price, same string everywhere: "₹32,000 INR". */
export function formatPriceINR(amount: number): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `₹${formatted} INR`;
}
