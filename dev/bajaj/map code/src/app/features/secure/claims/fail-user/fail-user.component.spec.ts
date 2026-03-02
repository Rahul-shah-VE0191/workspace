import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FailUserComponent } from './fail-user.component';

describe('FailUserComponent', () => {
  let component: FailUserComponent;
  let fixture: ComponentFixture<FailUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FailUserComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FailUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
