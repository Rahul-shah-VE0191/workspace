import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicalAdmissibilityComponent } from './medical-admissibility.component';

describe('MedicalAdmissibilityComponent', () => {
  let component: MedicalAdmissibilityComponent;
  let fixture: ComponentFixture<MedicalAdmissibilityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MedicalAdmissibilityComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MedicalAdmissibilityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
