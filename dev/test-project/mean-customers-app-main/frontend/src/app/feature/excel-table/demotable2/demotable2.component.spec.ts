import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Demotable2Component } from './demotable2.component';

describe('Demotable2Component', () => {
  let component: Demotable2Component;
  let fixture: ComponentFixture<Demotable2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Demotable2Component]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(Demotable2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
