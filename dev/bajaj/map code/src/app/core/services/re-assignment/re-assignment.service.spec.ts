import { TestBed } from '@angular/core/testing';

import { ReAssignmentService } from './re-assignment.service';

describe('ReAssignmentService', () => {
  let service: ReAssignmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReAssignmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
