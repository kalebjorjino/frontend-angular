import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { SpringPage, Departamento, DepartamentoRequest } from '../../models/models';
import { extractArray } from '../api.service';

const BASE = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class DepartamentoService {

  private http = inject(HttpClient);

  listar(page = 0, size = 200): Observable<SpringPage<Departamento>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<SpringPage<Departamento>>(`${BASE}/departamentos`, { params });
  }

  obtenerPorId(id: number): Observable<Departamento> {
    return this.http.get<Departamento>(`${BASE}/departamentos/${id}`);
  }

  buscar(nombre: string): Observable<Departamento[]> {
    const params = new HttpParams().set('nombre', nombre);

    return this.http.get<any>(`${BASE}/departamentos/buscar`, { params }).pipe(
      map(res => extractArray(res))
    );
  }

  crear(data: DepartamentoRequest): Observable<Departamento> {
    return this.http.post<Departamento>(`${BASE}/departamentos`, data);
  }

  actualizar(id: number, data: DepartamentoRequest): Observable<Departamento> {
    return this.http.put<Departamento>(`${BASE}/departamentos/${id}`, data);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/departamentos/${id}`);
  }
}
