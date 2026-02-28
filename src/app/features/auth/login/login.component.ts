import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private notify = inject(NotificationService);

  form = this.fb.group({
    username: ['admin',   [Validators.required]],
    password: ['admin123',[Validators.required, Validators.minLength(4)]]
  });

  loading     = false;
  hidePass    = true;
  errorMsg    = '';

  get u() { return this.form.get('username')!; }
  get p() { return this.form.get('password')!; }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.validationError('Errores de validación', [
        'El usuario es requerido',
        'La contraseña es requerida y debe tener al menos 4 caracteres'
      ]);
      return;
    }
    this.loading  = true;
    this.errorMsg = '';

    this.auth.login(this.form.value as { username: string; password: string }).subscribe({
      next: () => {
        this.loading = false;
        this.notify.success(`Bienvenido, ${this.form.value.username}`, 'Sesión iniciada correctamente');
        this.router.navigate(['/principal']);
      },
      error: (e: Error) => {
        this.loading  = false;
        this.errorMsg = e.message;
        this.notify.error('Error de autenticación', e.message || 'Usuario o contraseña incorrectos');
      }
    });
  }
}
