import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Statement } from '../models/statement.model';
import { environment } from '../environments/environment';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class StatementService {
  private apiUrl = environment.apiUrl + '/statements';

  constructor(private http: HttpClient) { }

  listByUser(userId: number): Observable<Statement[]> {
    return this.http.get<Statement[]>(`${environment.apiUrl}/customers/${userId}/statements`);
  }

  download(userId: number, month: number, year: number): Observable<Blob> {
    return this.http.get(`${environment.apiUrl}/customers/${userId}/statements?month=${month}&year=${year}`, 
      { responseType: 'blob' });
  }
}
