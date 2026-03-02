import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BucketSavingComponent } from './bucket-saving.component';

describe('BucketSavingComponent', () => {
  let component: BucketSavingComponent;
  let fixture: ComponentFixture<BucketSavingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BucketSavingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BucketSavingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
