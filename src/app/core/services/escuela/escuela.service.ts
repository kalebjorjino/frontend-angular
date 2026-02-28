import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { EscuelasPagedModel, Escuela, EscuelaRequest } from '../../models/models';
import { extractArray, mapEscuela } from '../api.service';

const BASE = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class EscuelaService {

  private http = inject(HttpClient);

  /* =========================
     LISTAR PAGINADO
  ========================== */
  listar(
    page = 0,
    size = 10,
    sortBy = 'id',
    direction = 'asc'
  ): Observable<{
    content: Escuela[];
    totalElements: number;
    totalPages: number;
    number: number;
  }> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);

    return this.http.get<EscuelasPagedModel>(`${BASE}/escuelas`, { params }).pipe(
      map(res => {

        const items = extractArray(res);
        const escuelas = items.map(mapEscuela);

        return {
          content: escuelas,
          totalElements: res.page?.totalElements ?? escuelas.length,
          totalPages: res.page?.totalPages ?? 1,
          number: res.page?.number ?? page,
        };
      })
    );
  }


  /* =========================
     BUSCAR FILTROS
  ========================== */
  buscar(
  departamento?: string | null,
  provincia?: string | null,
  distrito?: string | null,
  escuela?: string | null
): Observable<Escuela[]> {

  let params = new HttpParams();

  if (departamento && departamento.trim().length > 0) {
    params = params.set('departamento', departamento.trim());
  }

  if (provincia && provincia.trim().length > 0) {
    params = params.set('provincia', provincia.trim());
  }

  if (distrito && distrito.trim().length > 0) {
    params = params.set('distrito', distrito.trim());
  }

  if (escuela && escuela.trim().length > 0) {
    params = params.set('escuela', escuela.trim());
  }

  return this.http.get<any>(`${BASE}/escuelas/buscar`, { params }).pipe(
    map(res => extractArray(res).map(mapEscuela))
  );
}


  /* =========================
     BUSCAR GLOBAL
  ========================== */
  buscarGlobal(termino: string): Observable<Escuela[]> {

    const params = new HttpParams().set('termino', termino);

    return this.http.get<any>(`${BASE}/escuelas/buscar-global`, { params }).pipe(
      map(res => extractArray(res).map(mapEscuela))
    );
  }


  /* =========================
     OBTENER POR ID
  ========================== */
  obtenerPorId(id: number): Observable<Escuela> {

    return this.http.get<any>(`${BASE}/escuelas/${id}`).pipe(
      map(mapEscuela)
    );
  }


  /* =========================
     CREAR
  ========================== */
  crear(data: EscuelaRequest): Observable<Escuela> {

    return this.http.post<any>(`${BASE}/escuelas`, data).pipe(
      map(mapEscuela)
    );
  }


  /* =========================
     ACTUALIZAR
  ========================== */
  actualizar(id: number, data: EscuelaRequest): Observable<Escuela> {

    return this.http.put<any>(`${BASE}/escuelas/${id}`, data).pipe(
      map(mapEscuela)
    );
  }


  actualizarParcial(
    id: number,
    data: Partial<EscuelaRequest>
  ): Observable<Escuela> {

    return this.http.patch<any>(`${BASE}/escuelas/${id}`, data).pipe(
      map(mapEscuela)
    );
  }


  /* =========================
     ELIMINAR
  ========================== */
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE}/escuelas/${id}`);
  }
}
