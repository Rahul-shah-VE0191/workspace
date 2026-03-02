import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TariffTestingComponent } from './tariff-testing.component';

describe('TariffTestingComponent', () => {
  let component: TariffTestingComponent;
  let fixture: ComponentFixture<TariffTestingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TariffTestingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TariffTestingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
