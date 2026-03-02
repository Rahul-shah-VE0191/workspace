import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimAnalyticsComponent } from './claim-analytics.component';

describe('ClaimAnalyticsComponent', () => {
  let component: ClaimAnalyticsComponent;
  let fixture: ComponentFixture<ClaimAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClaimAnalyticsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClaimAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
