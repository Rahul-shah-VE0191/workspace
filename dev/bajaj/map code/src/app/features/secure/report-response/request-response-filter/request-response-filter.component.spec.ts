import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestResponseFilterComponent } from './request-response-filter.component';

describe('RequestResponseFilterComponent', () => {
  let component: RequestResponseFilterComponent;
  let fixture: ComponentFixture<RequestResponseFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestResponseFilterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequestResponseFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
