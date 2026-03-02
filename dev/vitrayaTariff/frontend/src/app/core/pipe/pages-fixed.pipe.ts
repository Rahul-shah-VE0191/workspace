import { Pipe, PipeTransform } from '@angular/core';
import { PageResult } from '@app/features/pdf-upload-orient/pdf-upload-orient.component';

@Pipe({
  name: 'pagesFixed',
  standalone: true
})
export class PagesFixedPipe implements PipeTransform {

transform(pages: PageResult[]): number {
    return pages?.filter((p) => p.corrected).length ?? 0;
  }

}
