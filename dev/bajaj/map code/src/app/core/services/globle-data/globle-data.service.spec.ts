import { TestBed } from '@angular/core/testing';

import { GlobleDataService } from './globle-data.service';

describe('GlobleDataService', () => {
  let service: GlobleDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GlobleDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
