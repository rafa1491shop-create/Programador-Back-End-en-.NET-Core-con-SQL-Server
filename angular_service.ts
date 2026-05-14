import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Patient, PatientCreate, PatientUpdate, PagedResult } from '../../core/models/patient.model';

@Injectable({ providedIn: 'root' })
export class PatientService {

  private base = `${environment.apiUrl}/patients`;

  constructor(private http: HttpClient) {}

  getAll(
    page           = 1,
    pageSize       = 10,
    name?:          string,
    documentNumber?: string
  ): Observable<PagedResult<Patient>> {
    let p = new HttpParams()
      .set('page',     page)
      .set('pageSize', pageSize);
    if (name)           p = p.set('name',           name);
    if (documentNumber) p = p.set('documentNumber', documentNumber);
    return this.http.get<PagedResult<Patient>>(this.base, { params: p });
  }

  getById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.base}/${id}`);
  }

  create(dto: PatientCreate): Observable<Patient> {
    return this.http.post<Patient>(this.base, dto);
  }

  update(id: number, dto: PatientUpdate): Observable<Patient> {
    return this.http.put<Patient>(`${this.base}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  getCreatedAfter(fromDate: string): Observable<Patient[]> {
    const p = new HttpParams().set('fromDate', fromDate);
    return this.http.get<Patient[]>(`${this.base}/created-after`, { params: p });
  }
}
