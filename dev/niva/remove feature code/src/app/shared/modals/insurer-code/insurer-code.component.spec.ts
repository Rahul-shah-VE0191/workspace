import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InsurerCodeComponent } from './insurer-code.component';

describe('InsurerCodeComponent', () => {
  let component: InsurerCodeComponent;
  let fixture: ComponentFixture<InsurerCodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InsurerCodeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InsurerCodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
