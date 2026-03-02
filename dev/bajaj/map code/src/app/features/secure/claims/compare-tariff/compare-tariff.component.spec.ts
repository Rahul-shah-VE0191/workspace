import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompareTariffComponent } from './compare-tariff.component';

describe('CompareTariffComponent', () => {
  let component: CompareTariffComponent;
  let fixture: ComponentFixture<CompareTariffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CompareTariffComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompareTariffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
