import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { adminEditorAccessGuard } from './admin-editor-access.guard';

describe('adminEditorAccessGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => adminEditorAccessGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
