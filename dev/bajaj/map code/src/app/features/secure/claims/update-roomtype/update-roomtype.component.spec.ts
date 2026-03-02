import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateRoomtypeComponent } from './update-roomtype.component';

describe('UpdateRoomtypeComponent', () => {
  let component: UpdateRoomtypeComponent;
  let fixture: ComponentFixture<UpdateRoomtypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UpdateRoomtypeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateRoomtypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
