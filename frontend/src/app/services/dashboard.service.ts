import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private readonly API_URL = 'http://localhost:3000/api/dashboard';

  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.API_URL}/stats`);
  }

  getRecentActivities(): Observable<any> {
    return this.http.get(`${this.API_URL}/activities`);
  }

  getDepartmentPerformance(): Observable<any> {
    return this.http.get(`${this.API_URL}/departments`);
  }

  getMonthlyTrends(): Observable<any> {
    return this.http.get(`${this.API_URL}/trends`);
  }
}
