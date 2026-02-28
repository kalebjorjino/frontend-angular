import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { SpringPage, Provincia, ProvinciaRequest } from '../../models/models';
import { extractArray } from '../api.service';

const BASE = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class ProvinciaService {

  private http = inject(HttpClient);

  listar(page = 0, size = 500): Observable<SpringPage<Provincia>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<SpringPage<Provincia>>(`${BASE}/provincias`, { params });
  }

  buscar(nombre: string): Observable<Provincia[]> {
    const params = new HttpParams().set('nombre', nombre);

    return this.http.get<any>(`${BASE}/provincias/buscar`, { params }).pipe(
      map(res => extractArray(res))
    );
  }

  crear(data: ProvinciaRequest): Observable<Provincia> {
    return this.http.post<Provincia>(`${BASE}/provincias`, data);
  }

  actualizar(id: number, data: ProvinciaRequest): Observable<Provincia> {
    return this.http.put<Provincia>(`${BASE}/provincias/${id}`, data);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/provincias/${id}`);
  }
}
