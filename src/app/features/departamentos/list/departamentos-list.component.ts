import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catchError, finalize, of } from 'rxjs';
import { Inject } from '@angular/core';

// Importación corregida
import { DepartamentoService } from '../../../core/services/departamento/departamento.service';

import { NotificationService } from '../../../core/services/notification.service';
import { Departamento } from '../../../core/models/models';

/* ── Diálogo inline ───────────────────────────── */
@Component({
  selector: 'app-dep-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Editar' : 'Nuevo' }} Departamento</h2>
    <mat-dialog-content>
      <form [formGroup]="form" style="padding:8px 0;">
        <mat-form-field appearance="outline" style="width:340px;max-width:100%;">
          <mat-label>Nombre *</mat-label>
          <input matInput formControlName="nombre" placeholder="Nombre del departamento">
          @if (form.get('nombre')!.touched && form.get('nombre')!.hasError('required'))  { <mat-error>Requerido</mat-error> }
          @if (form.get('nombre')!.touched && form.get('nombre')!.hasError('minlength')) { <mat-error>Mínimo 2 caracteres</mat-error> }
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dlg.close(null)">Cancelar</button>
      <button mat-raised-button color="warn" (click)="ok()"><mat-icon>save</mat-icon> Guardar</button>
    </mat-dialog-actions>
  `
})
export class DepDialogComponent implements OnInit {
  dlg  = inject(MatDialogRef<DepDialogComponent>);
  fb   = inject(FormBuilder);
  notify = inject(NotificationService);
  form = this.fb.group({ nombre: ['', [Validators.required, Validators.minLength(2)]] });
  constructor(@Inject(MAT_DIALOG_DATA) public data: Departamento | null) {}
  ngOnInit() { if (this.data) this.form.patchValue({ nombre: this.data.nombre }); }
  ok() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.validationError('Errores de validación', ['El nombre es requerido y debe tener al menos 2 caracteres']);
      return;
    }
    this.dlg.close({ nombre: (this.form.value.nombre as string).toUpperCase() });
  }
}

/* ── Lista ────────────────────────────────────── */
@Component({
  selector: 'app-departamentos-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatCardModule,
    MatDialogModule, MatTooltipModule, MatProgressSpinnerModule,
  ],
  template: `
    <nav class="bc"><a routerLink="/principal">Principal</a><mat-icon>chevron_right</mat-icon><span>Departamentos</span></nav>
    <div class="ph"><h1>Gestión de Departamentos</h1>
      <button mat-raised-button color="warn" (click)="abrir(null)"><mat-icon>add</mat-icon> Nuevo</button>
    </div>

    <mat-card style="margin-bottom:16px;">
      <mat-card-content style="padding:16px;">
        <mat-form-field appearance="outline" style="width:320px;">
          <mat-label>Buscar por nombre</mat-label>
          <mat-icon matPrefix>search</mat-icon>
          <input matInput [(ngModel)]="busqueda" (input)="filtrar()" placeholder="Nombre...">
          <button matSuffix mat-icon-button (click)="busqueda='';filtrar()"><mat-icon>clear</mat-icon></button>
        </mat-form-field>
      </mat-card-content>
    </mat-card>

    @if (loading) { <div class="cx"><mat-spinner diameter="40" color="warn"></mat-spinner></div> }

    <mat-card>
      <mat-card-content style="padding:0;">
        <table mat-table [dataSource]="ds" class="ft">
          <ng-container matColumnDef="n"> <th mat-header-cell *matHeaderCellDef>#</th>      <td mat-cell *matCellDef="let r;let i=index">{{i+1}}</td></ng-container>
          <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef>ID</th>     <td mat-cell *matCellDef="let r">{{r.id}}</td></ng-container>
          <ng-container matColumnDef="nombre"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let r">{{r.nombre}}</td></ng-container>
          <ng-container matColumnDef="acc">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let r">
              <button mat-icon-button color="primary" (click)="abrir(r)"    matTooltip="Editar"  ><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn"    (click)="borrar(r)"   matTooltip="Eliminar"><mat-icon>delete</mat-icon></button>
            </td>
          </ng-container>
          <tr mat-header-row *matHeaderRowDef="cols"></tr>
          <tr mat-row *matRowDef="let r;columns:cols;" class="hr"></tr>
        </table>
        @if (!loading && ds.data.length===0) { <div class="cx" style="color:#9e9e9e;">Sin resultados.</div> }
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .bc { display:flex;align-items:center;gap:4px;font-size:13px;color:#757575;margin-bottom:20px;
          a{color:#c62828;text-decoration:none;} mat-icon{font-size:16px;height:16px;width:16px;color:#bdbdbd;} }
    .ph { display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;
          h1{font-size:22px;font-weight:400;} }
    .ft { width:100%; }
    ::ng-deep .mat-mdc-header-row{background:#c62828;}
    ::ng-deep .mat-mdc-header-cell{color:#fff!important;font-weight:500!important;}
    .hr:hover td{background:#fff5f5;}
    .cx{display:flex;flex-direction:column;align-items:center;padding:40px;}
  `]
})
export class DepartamentosListComponent implements OnInit {
  private svc    = inject(DepartamentoService);
  private dialog = inject(MatDialog);
  private notify = inject(NotificationService);

  cols    = ['n','id','nombre','acc'];
  ds      = new MatTableDataSource<Departamento>([]);
  all:    Departamento[] = [];
  busqueda = '';
  loading  = false;

  ngOnInit() { this.cargar(); }

  cargar() {
    this.loading = true;
    this.svc.listar().pipe(
      catchError(() => of({ content: [] as Departamento[] } as any)),
      finalize(() => this.loading = false)
    ).subscribe(r => { 
      this.all = r.content; 
      this.ds.data = [...this.all]; 
      this.filtrar(); // Aplicar filtro si había algo escrito
    });
  }

  filtrar() {
    const q = this.busqueda.toLowerCase();
    if (!q) {
      this.ds.data = [...this.all];
      return;
    }
    this.ds.data = this.all.filter(d => d.nombre.toLowerCase().includes(q));
  }

  abrir(dep: Departamento | null) {
    this.dialog.open(DepDialogComponent, { width:'420px', data: dep })
      .afterClosed().subscribe(res => {
        if (!res) return;
        
        const op = dep 
          ? this.svc.actualizar(dep.id, res) 
          : this.svc.crear(res);
          
        op.pipe(catchError(e => { this.err(e); return of(null); }))
          .subscribe(r => {
            if(r !== null){
              this.notify.success(
                dep ? 'Departamento actualizado' : 'Departamento creado', 
                dep ? 'Se actualizó correctamente' : 'Se creó correctamente'
              );
              this.cargar();
            }
          });
      });
  }

  borrar(dep: Departamento) {
    this.notify.confirm('Eliminar departamento', `¿Está seguro de que desea eliminar "${dep.nombre}"?`, 'Eliminar', 'Cancelar')
      .then(ok => {
        if (!ok) return;
        this.svc.eliminar(dep.id).pipe(catchError(e => { this.err(e); return of(null); }))
          .subscribe(() => {
            this.notify.success('Éxito', 'Departamento eliminado correctamente');
            this.cargar();
          });
      });
  }

  private err(e: any) {
    this.notify.error('Error', e?.error?.message ?? 'Error al conectar con el servidor');
  }
}
