import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdfJustviewComponent } from './pdf-justview.component';

describe('PdfJustviewComponent', () => {
  let component: PdfJustviewComponent;
  let fixture: ComponentFixture<PdfJustviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdfJustviewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PdfJustviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
