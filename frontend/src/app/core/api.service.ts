import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Bike, BikeRequest, DashboardData, PublicBike, SellRequest } from './models';

export interface BikeFilter {
  from?: string;
  to?: string;
  dateBy?: 'purchase' | 'sale';
  status?: 'InStock' | 'Sold' | '';
  search?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  imageUrl(imageId: string): string {
    return `${this.base}/api/images/${imageId}`;
  }

  /** Public catalog gives a relative path such as /api/images/abc. */
  publicImageUrl(path: string): string {
    return `${this.base}${path}`;
  }

  verifyKey(): Observable<unknown> {
    return this.http.get(`${this.base}/api/auth/verify`);
  }

  listBikes(f: BikeFilter): Observable<Bike[]> {
    let params = new HttpParams().set('dateBy', f.dateBy ?? 'purchase');
    if (f.from) params = params.set('from', f.from);
    if (f.to) params = params.set('to', f.to);
    if (f.status) params = params.set('status', f.status);
    if (f.search) params = params.set('search', f.search);
    return this.http.get<Bike[]>(`${this.base}/api/bikes`, { params });
  }

  getBike(id: string): Observable<Bike> {
    return this.http.get<Bike>(`${this.base}/api/bikes/${id}`);
  }

  createBike(body: BikeRequest): Observable<Bike> {
    return this.http.post<Bike>(`${this.base}/api/bikes`, body);
  }

  updateBike(id: string, body: BikeRequest): Observable<Bike> {
    return this.http.put<Bike>(`${this.base}/api/bikes/${id}`, body);
  }

  deleteBike(id: string): Observable<unknown> {
    return this.http.delete(`${this.base}/api/bikes/${id}`);
  }

  sellBike(id: string, body: SellRequest): Observable<Bike> {
    return this.http.post<Bike>(`${this.base}/api/bikes/${id}/sell`, body);
  }

  undoSale(id: string): Observable<Bike> {
    return this.http.delete<Bike>(`${this.base}/api/bikes/${id}/sale`);
  }

  uploadImage(id: string, file: File): Observable<unknown> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post(`${this.base}/api/bikes/${id}/image`, form);
  }

  dashboard(from?: string, to?: string): Observable<DashboardData> {
    let params = new HttpParams();
    if (from) params = params.set('from', from);
    if (to) params = params.set('to', to);
    return this.http.get<DashboardData>(`${this.base}/api/dashboard`, { params });
  }

  publicBikes(): Observable<PublicBike[]> {
    return this.http.get<PublicBike[]>(`${this.base}/api/public/bikes`);
  }
}
