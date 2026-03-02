import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeDecisionComponent } from './change-decision.component';

describe('ChangeDecisionComponent', () => {
  let component: ChangeDecisionComponent;
  let fixture: ComponentFixture<ChangeDecisionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChangeDecisionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChangeDecisionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
