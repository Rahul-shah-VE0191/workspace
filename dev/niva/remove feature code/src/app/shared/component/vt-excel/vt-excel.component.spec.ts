import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VtExcelComponent } from './vt-excel.component';

describe('VtExcelComponent', () => {
  let component: VtExcelComponent;
  let fixture: ComponentFixture<VtExcelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VtExcelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VtExcelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
