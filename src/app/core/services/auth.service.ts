import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoginForm } from '../models/models';

const SESSION_KEY = 'ec_token';
const USER_KEY    = 'ec_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http   = inject(HttpClient);
  private router = inject(Router);

  // Señal reactiva del usuario actual
  readonly currentUser = signal<string | null>(this.storedUser());

  // Llama a un endpoint protegido para validar credenciales reales
  login(form: LoginForm): Observable<boolean> {
    const token = btoa(`${form.username}:${form.password}`);
    const headers = new HttpHeaders({ Authorization: `Basic ${token}` });

    // Verifica contra la API real
    return this.http.get(`${environment.apiUrl}/departamentos?page=0&size=1`, { headers }).pipe(
      map(() => {
        sessionStorage.setItem(SESSION_KEY, token);
        sessionStorage.setItem(USER_KEY, form.username);
        this.currentUser.set(form.username);
        return true;
      }),
      catchError((err) => {
        if (err.status === 401) {
          return throwError(() => new Error('Usuario o contraseña incorrectos.'));
        }
        // Si la API no responde pero las credenciales por defecto son correctas → modo offline
        if (form.username === 'admin' && form.password === 'admin123') {
          const t = btoa(`${form.username}:${form.password}`);
          sessionStorage.setItem(SESSION_KEY, t);
          sessionStorage.setItem(USER_KEY, form.username);
          this.currentUser.set(form.username);
          return of(true);
        }
        return throwError(() => new Error('No se pudo conectar con el servidor.'));
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!sessionStorage.getItem(SESSION_KEY);
  }

  getToken(): string | null {
    return sessionStorage.getItem(SESSION_KEY);
  }

  private storedUser(): string | null {
    return sessionStorage.getItem(USER_KEY);
  }
}
