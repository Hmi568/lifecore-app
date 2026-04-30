import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { CurrencyCode } from '../types';

export function formatCurrency(amount: number, currency: CurrencyCode = 'PKR') {
  const settings: Record<CurrencyCode, { locale: string; currency: string }> = {
    PKR: { locale: 'en-PK', currency: 'PKR' },
    AED: { locale: 'en-AE', currency: 'AED' },
    USD: { locale: 'en-US', currency: 'USD' },
    INR: { locale: 'en-IN', currency: 'INR' },
    EUR: { locale: 'de-DE', currency: 'EUR' },
    GBP: { locale: 'en-GB', currency: 'GBP' },
  };

  const { locale, currency: currencyCode } = settings[currency] || settings.PKR;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
