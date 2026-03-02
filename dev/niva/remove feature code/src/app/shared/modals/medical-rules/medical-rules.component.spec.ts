import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicalRulesComponent } from './medical-rules.component';

describe('MedicalRulesComponent', () => {
  let component: MedicalRulesComponent;
  let fixture: ComponentFixture<MedicalRulesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MedicalRulesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MedicalRulesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
