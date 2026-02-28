import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors, FormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';

import { Escuela, EscuelaRequest, Distrito } from '../../../core/models/models';
import { NotificationService } from '../../../core/services/notification.service';

// Validador personalizado: RUC peruano 11 dígitos
function rucValidator(c: AbstractControl): ValidationErrors | null {
  return c.value && /^\d{11}$/.test(c.value) ? null : { rucInvalido: true };
}
// Validador email básico
function emailValidator(c: AbstractControl): ValidationErrors | null {
  if (!c.value) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value) ? null : { emailInvalido: true };
}
// Validador teléfono Perú (9 dígitos)
function telefonoValidator(c: AbstractControl): ValidationErrors | null {
  if (!c.value) return null;
  return /^\d{9}$/.test(c.value) ? null : { telefonoInvalido: true };
}

export interface EscuelaDialogData {
  escuela: Escuela | null;
  distritos: Distrito[];
}

@Component({
  selector: 'app-escuela-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatIconModule,
    MatAutocompleteModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.escuela ? 'Editar Escuela' : 'Nueva Escuela' }}</h2>

    <mat-dialog-content>
      <form [formGroup]="form" class="dlg-form">

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>RUC *</mat-label>
          <input matInput formControlName="ruc" placeholder="11 dígitos" maxlength="11">
          @if (f['ruc'].touched && f['ruc'].hasError('required'))  { <mat-error>El RUC es requerido</mat-error> }
          @if (f['ruc'].touched && f['ruc'].hasError('rucInvalido')) { <mat-error>El RUC debe tener exactamente 11 dígitos numéricos</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Nombre del establecimiento *</mat-label>
          <input matInput formControlName="nombreEstablecimiento" placeholder="Nombre de la escuela">
          @if (f['nombreEstablecimiento'].touched && f['nombreEstablecimiento'].hasError('required'))  { <mat-error>El nombre es requerido</mat-error> }
          @if (f['nombreEstablecimiento'].touched && f['nombreEstablecimiento'].hasError('minlength')) { <mat-error>Mínimo 3 caracteres</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Dirección *</mat-label>
          <input matInput formControlName="direccion" placeholder="Av. / Jr. / Calle...">
          @if (f['direccion'].touched && f['direccion'].hasError('required')) { <mat-error>La dirección es requerida</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Correo electrónico</mat-label>
          <mat-icon matPrefix>email</mat-icon>
          <input matInput formControlName="correo" type="email" placeholder="correo@escuela.pe">
          @if (f['correo'].touched && f['correo'].hasError('emailInvalido')) { <mat-error>Correo electrónico inválido</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Teléfono</mat-label>
          <mat-icon matPrefix>phone</mat-icon>
          <input matInput formControlName="telefono" placeholder="9XXXXXXXX" maxlength="9">
          @if (f['telefono'].touched && f['telefono'].hasError('telefonoInvalido')) { <mat-error>El teléfono debe tener 9 dígitos</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Distrito *</mat-label>
          <input type="text"
                 placeholder="Escriba para buscar..."
                 matInput
                 [formControl]="distritoCtrl"
                 [matAutocomplete]="auto">
          <mat-autocomplete #auto="matAutocomplete" [displayWith]="displayFn" (optionSelected)="onDistritoSelected($event)">
            @for (d of filteredDistritos | async; track d.id) {
              <mat-option [value]="d">
                {{ d.nombre }}
              </mat-option>
            }
          </mat-autocomplete>
          @if (distritoCtrl.touched && f['idDistrito'].hasError('required')) { <mat-error>Seleccione un distrito de la lista</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Estado *</mat-label>
          <mat-select formControlName="estado">
            <mat-option value="ACTIVO">Activo</mat-option>
            <mat-option value="INACTIVO">Inactivo</mat-option>
            <mat-option value="Con autorización">Con autorización</mat-option>
            <mat-option value="Sin autorización">Sin autorización</mat-option>
          </mat-select>
        </mat-form-field>

      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="dialogRef.close(null)">Cancelar</button>
      <button mat-raised-button color="warn" (click)="guardar()">
        <mat-icon>save</mat-icon> Guardar
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dlg-form { display:flex; flex-direction:column; min-width:480px; padding:8px 0;
      @media (max-width:600px) { min-width:unset; } }
    .w-full   { width:100%; margin-bottom:4px; }
  `]
})
export class EscuelaDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private notify = inject(NotificationService);
  dialogRef  = inject(MatDialogRef<EscuelaDialogComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: EscuelaDialogData) {}

  // Control independiente para el input de autocompletado
  distritoCtrl = new FormControl<string | Distrito>('');
  filteredDistritos!: Observable<Distrito[]>;

  form = this.fb.group({
    ruc:                  ['', [Validators.required, rucValidator]],
    nombreEstablecimiento:['', [Validators.required, Validators.minLength(3)]],
    direccion:            ['', [Validators.required]],
    correo:               ['', [emailValidator]],
    telefono:             ['', [telefonoValidator]],
    idDistrito:           [null as number | null, [Validators.required]],
    estado:               ['ACTIVO', [Validators.required]],
  });

  get f() { return this.form.controls; }

  ngOnInit() {
    // Configurar filtro de distritos
    this.filteredDistritos = this.distritoCtrl.valueChanges.pipe(
      startWith(''),
      map(value => {
        const name = typeof value === 'string' ? value : value?.nombre;
        return name ? this._filter(name as string) : this.data.distritos.slice();
      })
    );

    // Cargar datos si es edición
    if (this.data.escuela) {
      const e = this.data.escuela;
      this.form.patchValue({
        ruc: e.ruc,
        nombreEstablecimiento: e.nombreEstablecimiento,
        direccion: e.direccion,
        correo: e.correo ?? '',
        telefono: e.telefono ?? '',
        idDistrito: e.idDistrito,
        estado: e.estado,
      });

      // Buscar el objeto distrito completo para mostrarlo en el input
      const dist = this.data.distritos.find(d => d.id === e.idDistrito);
      if (dist) {
        this.distritoCtrl.setValue(dist);
      }
    }
  }

  // Función para mostrar el nombre en el input una vez seleccionado el objeto
  displayFn(dist: Distrito): string {
    return dist && dist.nombre ? dist.nombre : '';
  }

  // Filtro de búsqueda
  private _filter(name: string): Distrito[] {
    const filterValue = name.toLowerCase();
    return this.data.distritos.filter(option => option.nombre.toLowerCase().includes(filterValue));
  }

  // Al seleccionar una opción del autocompletado
  onDistritoSelected(event: MatAutocompleteSelectedEvent) {
    const dist = event.option.value as Distrito;
    this.form.patchValue({ idDistrito: dist.id });
  }

  guardar() {
    // Validar que se haya seleccionado un distrito válido (que idDistrito tenga valor)
    if (!this.form.value.idDistrito) {
      this.distritoCtrl.setErrors({ required: true });
      this.distritoCtrl.markAsTouched();
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.mostrarErroresValidacion();
      return;
    }

    const payload: EscuelaRequest = {
      ruc:                   this.form.value.ruc!,
      nombreEstablecimiento: this.form.value.nombreEstablecimiento!,
      direccion:             this.form.value.direccion!,
      correo:                this.form.value.correo || null,
      telefono:              this.form.value.telefono || null,
      idDistrito:            this.form.value.idDistrito!,
      estado:                this.form.value.estado!,
    };
    this.dialogRef.close(payload);
  }

  private mostrarErroresValidacion() {
    const errores: string[] = [];

    const controls = this.form.controls;
    for (const key in controls) {
      const control = controls[key as keyof typeof controls];
      if (control.invalid) {
        if (key === 'ruc') {
          if (control.hasError('required')) errores.push('El RUC es requerido');
          if (control.hasError('rucInvalido')) errores.push('El RUC debe tener exactamente 11 dígitos numéricos');
        } else if (key === 'nombreEstablecimiento') {
          if (control.hasError('required')) errores.push('El nombre del establecimiento es requerido');
          if (control.hasError('minlength')) errores.push('El nombre debe tener al menos 3 caracteres');
        } else if (key === 'direccion') {
          if (control.hasError('required')) errores.push('La dirección es requerida');
        } else if (key === 'idDistrito') {
          if (control.hasError('required')) errores.push('Debe seleccionar un distrito de la lista');
        } else if (key === 'correo') {
          if (control.hasError('emailInvalido')) errores.push('El correo electrónico es inválido');
        } else if (key === 'telefono') {
          if (control.hasError('telefonoInvalido')) errores.push('El teléfono debe tener 9 dígitos');
        }
      }
    }

    if (errores.length > 0) {
      this.notify.validationError('Errores de validación', errores);
    }
  }
}
