import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessingReportComponent } from './processing-report.component';

describe('ProcessingReportComponent', () => {
  let component: ProcessingReportComponent;
  let fixture: ComponentFixture<ProcessingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProcessingReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProcessingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
