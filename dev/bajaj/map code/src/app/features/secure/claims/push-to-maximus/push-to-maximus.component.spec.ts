import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PushToMaximusComponent } from './push-to-maximus.component';

describe('PushToMaximusComponent', () => {
  let component: PushToMaximusComponent;
  let fixture: ComponentFixture<PushToMaximusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PushToMaximusComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PushToMaximusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
