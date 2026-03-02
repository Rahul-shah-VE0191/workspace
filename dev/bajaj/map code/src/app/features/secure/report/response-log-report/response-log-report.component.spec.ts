import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResponseLogReportComponent } from './response-log-report.component';

describe('ResponseLogReportComponent', () => {
  let component: ResponseLogReportComponent;
  let fixture: ComponentFixture<ResponseLogReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ResponseLogReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResponseLogReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
