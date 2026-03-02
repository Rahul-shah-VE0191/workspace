import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdfUploadOrientComponent } from './pdf-upload-orient.component';

describe('PdfUploadOrientComponent', () => {
  let component: PdfUploadOrientComponent;
  let fixture: ComponentFixture<PdfUploadOrientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdfUploadOrientComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PdfUploadOrientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
