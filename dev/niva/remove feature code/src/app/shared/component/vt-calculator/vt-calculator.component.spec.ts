import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VtCalculatorComponent } from './vt-calculator.component';

describe('VtCalculatorComponent', () => {
  let component: VtCalculatorComponent;
  let fixture: ComponentFixture<VtCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VtCalculatorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VtCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
