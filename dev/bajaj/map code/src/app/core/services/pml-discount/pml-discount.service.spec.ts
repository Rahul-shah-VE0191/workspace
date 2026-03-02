import { TestBed } from '@angular/core/testing';

import { PmlDiscountService } from './pml-discount.service';

describe('PmlDiscountService', () => {
  let service: PmlDiscountService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PmlDiscountService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
