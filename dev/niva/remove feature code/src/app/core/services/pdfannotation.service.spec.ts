import { TestBed } from '@angular/core/testing';

import { PdfannotationService } from './pdfannotation.service';

describe('PdfannotationService', () => {
  let service: PdfannotationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PdfannotationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
