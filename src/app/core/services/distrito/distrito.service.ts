import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { SpringPage, Distrito, DistritoRequest } from '../../models/models';
import { extractArray } from '../api.service';

const BASE = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class DistritoService {

  private http = inject(HttpClient);

  listar(page = 0, size = 2000): Observable<SpringPage<Distrito>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<SpringPage<Distrito>>(`${BASE}/distritos`, { params });
  }

  buscar(nombre: string): Observable<Distrito[]> {
    const params = new HttpParams().set('nombre', nombre);

    return this.http.get<any>(`${BASE}/distritos/buscar`, { params }).pipe(
      map(res => extractArray(res))
    );
  }

  crear(data: DistritoRequest): Observable<Distrito> {
    return this.http.post<Distrito>(`${BASE}/distritos`, data);
  }

  actualizar(id: number, data: DistritoRequest): Observable<Distrito> {
    return this.http.put<Distrito>(`${BASE}/distritos/${id}`, data);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/distritos/${id}`);
  }
}
