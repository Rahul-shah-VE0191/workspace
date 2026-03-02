import { TestBed } from '@angular/core/testing';

import { ClaimListService } from './claim-list.service';

describe('ClaimListService', () => {
  let service: ClaimListService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ClaimListService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
