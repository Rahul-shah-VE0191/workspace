import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimDetailErrorScreenComponent } from './claim-detail-error-screen.component';

describe('ClaimDetailErrorScreenComponent', () => {
  let component: ClaimDetailErrorScreenComponent;
  let fixture: ComponentFixture<ClaimDetailErrorScreenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClaimDetailErrorScreenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClaimDetailErrorScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
