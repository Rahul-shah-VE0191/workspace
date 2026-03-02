import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit } from '@angular/core';
import {  NgxExtendedPdfViewerModule, NgxExtendedPdfViewerService } from 'ngx-extended-pdf-viewer';
@Component({
  selector: 'app-pdf-justview',
  standalone: true,
    imports: [NgxExtendedPdfViewerModule, CommonModule],
  templateUrl: './pdf-justview.component.html',
  styleUrl: './pdf-justview.component.css'
})
export class PdfJustviewComponent implements OnInit, AfterViewInit {
pdfSrc :any;

  ngOnInit(): void {
     this.pdfSrc = 'assets/pdf-doc/250003296P_combined_files.pdf';
  }

  ngAfterViewInit(): void {
   // this.pdfSrc = 'assets/pdf-doc/250003296P_combined_files.pdf';
  }
}
