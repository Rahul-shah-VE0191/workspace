import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VtNgSelectComponent } from './vt-ng-select.component';

describe('VtNgSelectComponent', () => {
  let component: VtNgSelectComponent;
  let fixture: ComponentFixture<VtNgSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VtNgSelectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VtNgSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
