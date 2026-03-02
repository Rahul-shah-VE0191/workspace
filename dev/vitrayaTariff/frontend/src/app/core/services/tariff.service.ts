import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TariffPlan {
  id: number;
  name: string;
  type: string;
  baseRate: number;
  status: string;
  createdDate: Date;
  lastModified: Date;
}

@Injectable({
  providedIn: 'root'
})
export class TariffService {
  private apiUrl = 'api/tariffs'; // This will be proxied to backend

  constructor(private http: HttpClient) { }

  getTariffs(): Observable<TariffPlan[]> {
    return this.http.get<TariffPlan[]>(this.apiUrl);
  }

  getTariff(id: number): Observable<TariffPlan> {
    return this.http.get<TariffPlan>(`${this.apiUrl}/${id}`);
  }

  createTariff(tariff: Omit<TariffPlan, 'id'>): Observable<TariffPlan> {
    return this.http.post<TariffPlan>(this.apiUrl, tariff);
  }

  updateTariff(tariff: TariffPlan): Observable<TariffPlan> {
    return this.http.put<TariffPlan>(`${this.apiUrl}/${tariff.id}`, tariff);
  }

  deleteTariff(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
