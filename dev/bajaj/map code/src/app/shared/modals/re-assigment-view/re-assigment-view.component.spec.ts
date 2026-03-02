import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReAssigmentViewComponent } from './re-assigment-view.component';

describe('ReAssigmentViewComponent', () => {
  let component: ReAssigmentViewComponent;
  let fixture: ComponentFixture<ReAssigmentViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReAssigmentViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReAssigmentViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
