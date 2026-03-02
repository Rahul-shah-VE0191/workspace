import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdfAnnotationComponent } from './pdf.component';

describe('PdfAnnotationComponent', () => {
  let component: PdfAnnotationComponent;
  let fixture: ComponentFixture<PdfAnnotationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PdfAnnotationComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(PdfAnnotationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
