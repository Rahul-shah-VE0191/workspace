import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TariffLineItemComponent } from './tariff-line-item.component';

describe('TariffLineItemComponent', () => {
  let component: TariffLineItemComponent;
  let fixture: ComponentFixture<TariffLineItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TariffLineItemComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TariffLineItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
