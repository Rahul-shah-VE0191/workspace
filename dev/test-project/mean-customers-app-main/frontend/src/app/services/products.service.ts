import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  directApi: string = 'https://www.givefood.org.uk/api/2/foodbanks/';
  private apiUrl = 'http://localhost:3000/api/products';

  paginationAPi:string ='http://localhost:3000/api/foodbanks'

  constructor(private http: HttpClient) {}

  getProducts(page: number, pageSize: number): Observable<any> {
    const params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    return this.http.get<any>(this.apiUrl, { params });
  }

  getFoods(page: number, pageSize: number, searchTerm: string): Observable<any> {
    const params = new HttpParams()
      .set('page', page)
      .set('limit', pageSize)
      .set('search', searchTerm);

    return this.http.get<any>(this.paginationAPi, { params });
  }



  getDirectApiCall(): Observable<any> {
    return this.http.get<any>(`${this.directApi}`);
  }
}
