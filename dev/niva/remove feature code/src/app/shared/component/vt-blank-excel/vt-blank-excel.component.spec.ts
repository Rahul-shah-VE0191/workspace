import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VtBlankExcelComponent } from './vt-blank-excel.component';

describe('VtBlankExcelComponent', () => {
  let component: VtBlankExcelComponent;
  let fixture: ComponentFixture<VtBlankExcelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VtBlankExcelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VtBlankExcelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
