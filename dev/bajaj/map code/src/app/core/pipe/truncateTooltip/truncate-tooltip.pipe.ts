import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncateTooltip'
})
export class TruncateTooltipPipe implements PipeTransform {

  /**
   * @param value    The full string.
   * @param limit    Max characters before truncating (default = 10).
   * @param trail    The trailing string to append (default = '..').
   */
  transform(value: string, limit: number = 10, trail: string = '..'): string {
    if (!value) return '';
    return value.length > limit ? value.slice(0, limit) + trail : value;
  }

}
