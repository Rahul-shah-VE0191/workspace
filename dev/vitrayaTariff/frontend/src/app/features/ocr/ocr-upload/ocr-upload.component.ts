import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ocr-upload',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './ocr-upload.component.html',
  styleUrl: './ocr-upload.component.scss'
})
export class OcrUploadComponent {
  selectedFile: File | null = null;
  extractedText: string = '';
  editedText: string = '';
  isProcessing: boolean = false;
  fileUrl: SafeResourceUrl | null = null;
  filePath: string = '';
  originalFileName: string = '';
  documentName: string = '';
  showSaveDialog: boolean = false;
  fileSize: number = 0;
  mimeType: string = '';
  s3Key: string = 'tariff-ocr-bucket/';
  s3Url: string = 's3://arn:aws:s3:eu-north-1:439244492296:accesspoint/tariff-ocr-bucket';

  private apiUrl = 'http://localhost:3000/api/ocr';

  constructor(
    private http: HttpClient,
    private router: Router,
    private sanitizer: DomSanitizer
  ) { }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.originalFileName = file.name;

      // Create preview URL for PDF/Image
      const objectUrl = URL.createObjectURL(file);
      this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);

      // Auto-extract on file selection
      this.extractText();
    }
  }

  extractText() {
    if (!this.selectedFile) {
      alert('Please select a file first');
      return;
    }

    this.isProcessing = true;
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.http.post<any>(`${this.apiUrl}/extract`, formData).subscribe({
      next: (response) => {
        this.extractedText = response.data.extractedText;
        this.editedText = response.data.extractedText;
        this.filePath = response.data.filePath;
        this.fileSize = response.data.fileSize;
        this.mimeType = response.data.mimeType;
        this.isProcessing = false;
      },
      error: (error) => {
        console.error('OCR Error:', error);
        alert('Failed to extract text from file');
        this.isProcessing = false;
      }
    });
  }

  onTextChange(newText: string) {
    this.editedText = newText;
  }

  openSaveDialog() {
    if (!this.editedText) {
      alert('No text to save');
      return;
    }
    this.showSaveDialog = true;
  }

  saveDocument() {
    if (!this.documentName.trim()) {
      alert('Please enter a document name');
      return;
    }

    const data = {
      name: this.documentName,
      originalFileName: this.originalFileName,
      extractedText: this.extractedText,
      editedText: this.editedText,
      filePath: this.filePath,
      fileSize: this.fileSize,
      mimeType: this.mimeType,
      s3Key: this.s3Key,
      s3Url: this.s3Url
    };


  
    this.http.post<any>(`${this.apiUrl}/save`, data).subscribe({
      next: (response) => {
        alert('Document saved successfully!');
        this.router.navigate(['/documents']);
      },
      error: (error) => {
        console.error('Save Error:', error);
        alert('Failed to save document');
      }
    });
  }


    saveFileDocument() {
    if (!this.documentName.trim()) {
      alert('Please enter a document name');
      return;
    }

     const formData = new FormData();
    
    // Append the file - the field name MUST match what multer expects
    // In your backend, multer is likely configured as: upload.single('file')
    formData.append('file', this.selectedFile || new File([], ''), this.selectedFile?.name);

    // Append the document name - this goes to req.body.name
    formData.append('name', this.documentName);

    this.http.post<any>(`${this.apiUrl}/extract-and-save`, formData).subscribe({
      next: (response) => {
        alert('Document saved successfully!');
        this.router.navigate(['/documents']);
      },
      error: (error) => {
        console.error('Save Error:', error);
        alert('Failed to save document');
      }
    });
  }

  cancelSave() {
    this.showSaveDialog = false;
    this.documentName = '';
  }

  reset() {
    this.selectedFile = null;
    this.extractedText = '';
    this.editedText = '';
    this.fileUrl = null;
    this.filePath = '';
    this.originalFileName = '';
    this.documentName = '';
    this.showSaveDialog = false;
    this.fileSize = 0;
    this.mimeType = '';
  }


  viewAllDocuments(){
    this.router.navigate(['/documents']);
  }
}