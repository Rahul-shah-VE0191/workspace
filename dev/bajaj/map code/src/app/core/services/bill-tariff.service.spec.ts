import { TestBed } from '@angular/core/testing';

import { BillTariffService } from './bill-tariff.service';

describe('BillTariffService', () => {
  let service: BillTariffService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BillTariffService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
