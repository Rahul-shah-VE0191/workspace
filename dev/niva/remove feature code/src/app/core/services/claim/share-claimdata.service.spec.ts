import { TestBed } from '@angular/core/testing';

import { ShareClaimdataService } from './share-claimdata.service';

describe('ShareClaimdataService', () => {
  let service: ShareClaimdataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShareClaimdataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
