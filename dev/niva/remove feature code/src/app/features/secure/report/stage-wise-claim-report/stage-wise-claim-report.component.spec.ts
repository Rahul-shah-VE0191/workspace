import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StageWiseClaimReportComponent } from './stage-wise-claim-report.component';

describe('StageWiseClaimReportComponent', () => {
  let component: StageWiseClaimReportComponent;
  let fixture: ComponentFixture<StageWiseClaimReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StageWiseClaimReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StageWiseClaimReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
