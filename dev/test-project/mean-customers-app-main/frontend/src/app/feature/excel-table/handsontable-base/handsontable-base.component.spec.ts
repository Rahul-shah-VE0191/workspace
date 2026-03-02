import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HandsontableBaseComponent } from './handsontable-base.component';

describe('HandsontableBaseComponent', () => {
  let component: HandsontableBaseComponent;
  let fixture: ComponentFixture<HandsontableBaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HandsontableBaseComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HandsontableBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
