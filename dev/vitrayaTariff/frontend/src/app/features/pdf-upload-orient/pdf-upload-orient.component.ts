import { CommonModule } from '@angular/common';
import { HttpEventType } from '@angular/common/http';
import { Component } from '@angular/core';
import { PagesFixedPipe } from '@app/core/pipe/pages-fixed.pipe';
import { PdfUploadService } from '@app/core/services/pdf-upload.service';
export interface PageResult {
  page: number;
  originalOrientation: string;
  detectedOrientation: string;
  corrected: boolean;
  rotationApplied: number;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  totalPages: number;
  pageResults: PageResult[];
  downloadUrl: string;
}
@Component({
  selector: 'app-pdf-upload-orient',
  standalone: true,
  imports: [CommonModule , PagesFixedPipe],
  templateUrl: './pdf-upload-orient.component.html',
  styleUrls: ['./pdf-upload-orient.component.scss']
})
export class PdfUploadOrientComponent {
selectedFile: File | null = null;
  isDragging = false;
  isUploading = false;
  uploadProgress = 0;
  result: any = null;
  error: string | null = null;

  constructor(private pdfUploadService: PdfUploadService) {}

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave() {
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  handleFile(file: File) {
    if (file.type !== 'application/pdf') {
      this.error = 'Please upload a PDF file only.';
      return;
    }
    this.selectedFile = file;
    this.result = null;
    this.error = null;
  }

  upload() {
    if (!this.selectedFile) return;

    this.isUploading = true;
    this.uploadProgress = 0;
    this.error = null;
    this.result = null;

    this.pdfUploadService.uploadPdf(this.selectedFile).subscribe({
      next: (event) => {
        debugger
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.uploadProgress = Math.round((100 * event.loaded) / event.total);
        } else if (event.type === HttpEventType.Response) {
          this.isUploading = false;
          this.result = event.body as UploadResponse;
        }
      },
      error: (err) => {
        this.isUploading = false;
        this.error = err?.error?.message || 'Upload failed. Please try again.';
      },
    });
  }

  // downloadFixed() {
  //   if (this.result?.data?.downloadUrl) {
  //     this.pdfUploadService.downloadFiles(this.result.data.downloadUrl);
  //   }
  // }


    downloadFixedPdf(): void {
    if (!this.result?.data?.outputFileName) return;

    this.pdfUploadService.downloadPdf(this.result.data.outputFileName).subscribe({
      next: (blob) => {
        this.pdfUploadService.savePdfToDevice(blob, this.result.outputFileName);
     
      },
      error: (err) => {
        
      }
    });
  }


  reset() {
    this.selectedFile = null;
    this.result = null;
    this.error = null;
    this.uploadProgress = 0;
  }

  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}
