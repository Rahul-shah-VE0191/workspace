import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VtDatePickerComponent } from './vt-date-picker.component';

describe('VtDatePickerComponent', () => {
  let component: VtDatePickerComponent;
  let fixture: ComponentFixture<VtDatePickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VtDatePickerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VtDatePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
