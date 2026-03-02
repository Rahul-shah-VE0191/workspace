import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CloserReasonComponent } from './closer-reason.component';

describe('CloserReasonComponent', () => {
  let component: CloserReasonComponent;
  let fixture: ComponentFixture<CloserReasonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CloserReasonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CloserReasonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
