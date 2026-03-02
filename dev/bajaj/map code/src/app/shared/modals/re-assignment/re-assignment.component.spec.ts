import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReAssignmentComponent } from './re-assignment.component';

describe('ReAssignmentComponent', () => {
  let component: ReAssignmentComponent;
  let fixture: ComponentFixture<ReAssignmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReAssignmentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
