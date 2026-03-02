import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncateDecimal'
})
export class TruncateDecimalPipe implements PipeTransform {

  transform(value: any, digits: number = 2): any {
    if (value == null || value === '') return value;

    const num = parseFloat(value);
    if (isNaN(num)) return value;

    // Round to fixed digits and remove trailing zeros
    return parseFloat(num.toFixed(digits));
  }

}
