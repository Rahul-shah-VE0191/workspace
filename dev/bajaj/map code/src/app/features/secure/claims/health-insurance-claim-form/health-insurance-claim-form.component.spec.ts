import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthInsuranceClaimFormComponent } from './health-insurance-claim-form.component';

describe('HealthInsuranceClaimFormComponent', () => {
  let component: HealthInsuranceClaimFormComponent;
  let fixture: ComponentFixture<HealthInsuranceClaimFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HealthInsuranceClaimFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HealthInsuranceClaimFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
