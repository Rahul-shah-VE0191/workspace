import { TestBed } from '@angular/core/testing';

import { ResponseLogService } from './response-log.service';

describe('ResponseLogService', () => {
  let service: ResponseLogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ResponseLogService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
