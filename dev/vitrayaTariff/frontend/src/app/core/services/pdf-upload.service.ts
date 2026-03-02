import { HttpClient, HttpEvent, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '@environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PdfUploadService {

 private apiUrl = `${environment.apiUrl}/pdf`;

  constructor(private http: HttpClient) {}

  uploadPdf(file: File): Observable<HttpEvent<any>> {
    const formData = new FormData();
    formData.append('pdf', file);

    const req = new HttpRequest('POST', `${this.apiUrl}/fix-orientation`, formData, {
      reportProgress: true,
      responseType: 'json',
    });

    return this.http.request(req);
  }

  // downloadFile(url: string): void {
  //   debugger
  //   // url is a relative path like /api/pdf/download/filename.pdf
  //   const fullUrl = `${environment.apiUrl}${url}`;
  //   const a = document.createElement('a');
  //   a.href = fullUrl;
  //   a.download = 'fixed_orientation.pdf';
  //   a.click();
  // }


  downloadPdf(filename: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/${filename}`, {
      responseType: 'blob'
    });
  }

  savePdfToDevice(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
