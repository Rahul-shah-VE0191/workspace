import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
interface OCRDocument {
  _id: string;
  name: string;
  originalFileName: string;
  extractedText: string;
  editedText: string;
  filePath: string;
  createdAt: Date;
}
@Component({
  selector: 'app-documents-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './documents-list.component.html',
  styleUrl: './documents-list.component.scss'
})
export class DocumentsListComponent implements OnInit {
  documents: OCRDocument[] = [];
  isLoading: boolean = true;
  selectedDocument: OCRDocument | null = null;
  showViewModal: boolean = false;

  private apiUrl = 'http://localhost:3000/api/ocr';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadDocuments();
  }

  loadDocuments() {
    this.isLoading = true;
    this.http.get<any>(`${this.apiUrl}/documents`).subscribe({
      next: (response) => {
        debugger
        this.documents = response.data.documents;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Load Error:', error);
        this.isLoading = false;
        alert('Failed to load documents');
      }
    });
  }

  viewDocument(doc: OCRDocument) {
    this.selectedDocument = doc;
    this.showViewModal = true;
  }

  closeViewModal() {
    this.showViewModal = false;
    this.selectedDocument = null;
  }

  deleteDocument(id: string) {
    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }

    this.http.delete<any>(`${this.apiUrl}/documents/${id}`).subscribe({
      next: (response) => {
        alert('Document deleted successfully');
        this.loadDocuments();
      },
      error: (error) => {
        console.error('Delete Error:', error);
        alert('Failed to delete document');
      }
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getPreviewText(text: string): string {
    return text.length > 150 ? text.substring(0, 150) + '...' : text;
  }

  goToUpload() {
    this.router.navigate(['/upload']);
  }
}