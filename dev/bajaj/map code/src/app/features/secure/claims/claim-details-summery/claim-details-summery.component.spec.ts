import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimDetailsSummeryComponent } from './claim-details-summery.component';

describe('ClaimDetailsSummeryComponent', () => {
  let component: ClaimDetailsSummeryComponent;
  let fixture: ComponentFixture<ClaimDetailsSummeryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClaimDetailsSummeryComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClaimDetailsSummeryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
