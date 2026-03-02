import { format, parseISO, isValid } from 'date-fns';
import { dateConfig, currencyConfig } from '@config/app.config';

/**
 * Format a date string
 */
export const formatDate = (
  date: string | Date | null | undefined,
  formatStr: string = dateConfig.displayFormat
): string => {
  if (!date) return '-';
  
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '-';
    return format(dateObj, formatStr);
  } catch {
    return '-';
  }
};

/**
 * Format a date with time
 */
export const formatDateTime = (date: string | Date | null | undefined): string => {
  return formatDate(date, dateConfig.dateTimeFormat);
};

/**
 * Format currency amount
 */
export const formatCurrency = (
  amount: number | null | undefined,
  currency: string = currencyConfig.currency,
  locale: string = currencyConfig.locale
): string => {
  if (amount === null || amount === undefined) return '-';
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
};

/**
 * Format number with thousands separator
 */
export const formatNumber = (
  value: number | null | undefined,
  locale: string = currencyConfig.locale
): string => {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat(locale).format(value);
};

/**
 * Format percentage
 */
export const formatPercentage = (
  value: number | null | undefined,
  decimals: number = 1
): string => {
  if (value === null || value === undefined) return '-';
  return `${value.toFixed(decimals)}%`;
};

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone: string | null | undefined): string => {
  if (!phone) return '-';
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as (XXX) XXX-XXXX
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  
  return phone;
};

/**
 * Capitalize first letter
 */
export const capitalize = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Format name (First Last)
 */
export const formatName = (firstName?: string, lastName?: string): string => {
  const parts = [firstName, lastName].filter(Boolean);
  return parts.join(' ') || '-';
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (str: string, maxLength: number): string => {
  if (!str || str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}...`;
};
