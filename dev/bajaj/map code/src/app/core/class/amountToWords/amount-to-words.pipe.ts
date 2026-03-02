import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'amountToWords'
})
export class AmountToWordsPipe implements PipeTransform {

  transform(value: number | string): string {
    if (value === null || value === undefined || value === '') return '';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    // Not a valid number → return as-is
    if (isNaN(num)) return String(value);

    // Format INR
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(num);

    // ✅ If amount is 0, return ONLY formatted value (no words, no "only")
    if (num === 0) {
      return formatted;  // Just "₹0.00"
    }

    // Convert integer part to words for non-zero values
    const words = this.numberToWords(Math.floor(num));
    return `${formatted}`;
  }

  private numberToWords(num: number): string {
    if (num === 0) return '';

    const a = [
      '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven',
      'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
      'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'
    ];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty',
      'sixty', 'seventy', 'eighty', 'ninety'];

    const convert = (n: number): string => {
      if (n < 20) return a[n];
      if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
      if (n < 1000) return a[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + convert(n % 100) : '');
      if (n < 100000) return convert(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
      if (n < 10000000) return convert(Math.floor(n / 100000)) + ' lakh' + (n % 100000 ? ' ' + convert(n % 100000) : '');
      return convert(Math.floor(n / 10000000)) + ' crore' + (n % 10000000 ? ' ' + convert(n % 10000000) : '');
    };

    const result = convert(num).trim();
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
}