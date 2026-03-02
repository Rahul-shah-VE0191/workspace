import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApiResponseTableComponent } from './api-response-table.component';

describe('ApiResponseTableComponent', () => {
  let component: ApiResponseTableComponent;
  let fixture: ComponentFixture<ApiResponseTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApiResponseTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApiResponseTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
