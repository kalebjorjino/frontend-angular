import { Component, inject, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { catchError, forkJoin, finalize, of } from 'rxjs';

// Importaciones corregidas
import { ProvinciaService } from '../../../core/services/provincia/provincia.service';
import { DepartamentoService } from '../../../core/services/departamento/departamento.service';
import { NotificationService } from '../../../core/services/notification.service'; // Usar NotificationService en lugar de ToastrService directo si es posible, o mantener Toastr si se prefiere

import { Provincia, Departamento } from '../../../core/models/models';

/* ── Diálogo ──────────────────────────────────── */
@Component({
  selector: 'app-prov-dialog',
  standalone: true,
  imports:[CommonModule,ReactiveFormsModule,MatDialogModule,MatFormFieldModule,MatInputModule,MatSelectModule,MatButtonModule,MatIconModule],
  template:`
    <h2 mat-dialog-title>{{ data.prov ? 'Editar':'Nueva' }} Provincia</h2>
    <mat-dialog-content>
      <form [formGroup]="form" style="display:flex;flex-direction:column;gap:4px;padding:8px 0;min-width:360px;">
        <mat-form-field appearance="outline" style="width:100%;">
          <mat-label>Nombre *</mat-label>
          <input matInput formControlName="nombre" placeholder="Nombre de la provincia">
          @if(f['nombre'].touched&&f['nombre'].hasError('required')){<mat-error>Requerido</mat-error>}
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%;">
          <mat-label>Departamento *</mat-label>
          <mat-select formControlName="idDepartamento">
            <mat-option [value]="null">— Seleccione —</mat-option>
            @for(d of data.deps;track d.id){<mat-option [value]="d.id">{{d.nombre}}</mat-option>}
          </mat-select>
          @if(f['idDepartamento'].touched&&f['idDepartamento'].hasError('required')){<mat-error>Seleccione un departamento</mat-error>}
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dlg.close(null)">Cancelar</button>
      <button mat-raised-button color="warn" (click)="ok()"><mat-icon>save</mat-icon> Guardar</button>
    </mat-dialog-actions>
  `
})
export class ProvDialogComponent implements OnInit {
  dlg=inject(MatDialogRef<ProvDialogComponent>);
  fb=inject(FormBuilder);
  form=this.fb.group({nombre:['',Validators.required],idDepartamento:[null as number|null,Validators.required]});
  get f(){return this.form.controls;}
  constructor(@Inject(MAT_DIALOG_DATA) public data:{prov:Provincia|null;deps:Departamento[]}){}
  ngOnInit(){if(this.data.prov)this.form.patchValue({nombre:this.data.prov.nombre,idDepartamento:this.data.prov.idDepartamento});}
  
  ok(){
    if(this.form.invalid){this.form.markAllAsTouched();return;}
    
    this.dlg.close({
      nombre:(this.form.value.nombre as string).toUpperCase(),
      idDepartamento: Number(this.form.value.idDepartamento)
    });
  }
}

/* ── Lista ────────────────────────────────────── */
@Component({
  selector:'app-provincias-list',
  standalone:true,
  imports:[
    CommonModule,FormsModule,RouterModule,
    MatTableModule,MatFormFieldModule,MatInputModule,MatSelectModule,
    MatButtonModule,MatIconModule,MatCardModule,
    MatDialogModule,MatTooltipModule,MatProgressSpinnerModule,
  ],
  template:`
    <nav class="bc"><a routerLink="/principal">Principal</a><mat-icon>chevron_right</mat-icon><span>Provincias</span></nav>
    <div class="ph"><h1>Gestión de Provincias</h1>
      <button mat-raised-button color="warn" (click)="abrir(null)"><mat-icon>add</mat-icon> Nueva</button>
    </div>
    <mat-card style="margin-bottom:16px;"><mat-card-content style="padding:16px;">
      <mat-form-field appearance="outline" style="width:320px;">
        <mat-label>Buscar por nombre</mat-label>
        <mat-icon matPrefix>search</mat-icon>
        <input matInput [(ngModel)]="busqueda" (input)="filtrar()" placeholder="Nombre...">
        <button matSuffix mat-icon-button (click)="busqueda='';filtrar()"><mat-icon>clear</mat-icon></button>
      </mat-form-field>
    </mat-card-content></mat-card>
    @if(loading){<div class="cx"><mat-spinner diameter="40" color="warn"></mat-spinner></div>}
    <mat-card><mat-card-content style="padding:0;">
      <table mat-table [dataSource]="ds" class="ft">
        <ng-container matColumnDef="n"><th mat-header-cell *matHeaderCellDef>#</th><td mat-cell *matCellDef="let r;let i=index">{{i+1}}</td></ng-container>
        <ng-container matColumnDef="id"><th mat-header-cell *matHeaderCellDef>ID</th><td mat-cell *matCellDef="let r">{{r.id}}</td></ng-container>
        <ng-container matColumnDef="nombre"><th mat-header-cell *matHeaderCellDef>Nombre</th><td mat-cell *matCellDef="let r">{{r.nombre}}</td></ng-container>
        <ng-container matColumnDef="dep"><th mat-header-cell *matHeaderCellDef>Departamento</th><td mat-cell *matCellDef="let r">{{depNombre(r.idDepartamento)}}</td></ng-container>
        <ng-container matColumnDef="acc"><th mat-header-cell *matHeaderCellDef>Acciones</th>
          <td mat-cell *matCellDef="let r">
            <button mat-icon-button color="primary" (click)="abrir(r)" matTooltip="Editar"><mat-icon>edit</mat-icon></button>
            <button mat-icon-button color="warn" (click)="borrar(r)" matTooltip="Eliminar"><mat-icon>delete</mat-icon></button>
          </td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let r;columns:cols;" class="hr"></tr>
      </table>
      @if(!loading&&ds.data.length===0){<div class="cx" style="color:#9e9e9e;">Sin resultados.</div>}
    </mat-card-content></mat-card>
  `,
  styles:[`
    .bc{display:flex;align-items:center;gap:4px;font-size:13px;color:#757575;margin-bottom:20px;
        a{color:#c62828;text-decoration:none;}mat-icon{font-size:16px;height:16px;width:16px;color:#bdbdbd;}}
    .ph{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;h1{font-size:22px;font-weight:400;}}
    .ft{width:100%;}
    ::ng-deep .mat-mdc-header-row{background:#c62828;}
    ::ng-deep .mat-mdc-header-cell{color:#fff!important;font-weight:500!important;}
    .hr:hover td{background:#fff5f5;}
    .cx{display:flex;flex-direction:column;align-items:center;padding:40px;}
  `]
})
export class ProvinciasListComponent implements OnInit {
  private svc    = inject(ProvinciaService);
  private depSvc = inject(DepartamentoService);
  private dialog = inject(MatDialog);
  private notify = inject(NotificationService);

  cols=['n','id','nombre','dep','acc'];
  ds=new MatTableDataSource<Provincia>([]);
  all:Provincia[]=[];
  deps:Departamento[]=[];
  busqueda='';
  loading=false;

  ngOnInit(){
    this.cargar();
  }

  cargar() {
    this.loading=true;
    forkJoin({
      p:this.svc.listar().pipe(catchError(()=>of({content:[]as Provincia[]} as any))),
      d:this.depSvc.listar().pipe(catchError(()=>of({content:[]as Departamento[]} as any))),
    }).pipe(finalize(()=>this.loading=false)).subscribe((r: any)=>{
      this.all=r.p.content || []; 
      this.ds.data=[...this.all]; 
      this.deps=r.d.content || [];
      this.filtrar();
    });
  }

  filtrar(){
    const q=this.busqueda.toLowerCase();
    if(!q) {
      this.ds.data = [...this.all];
      return;
    }
    this.ds.data=this.all.filter(p=>p.nombre.toLowerCase().includes(q));
  }

  depNombre(id:number){return this.deps.find(d=>d.id===id)?.nombre??'—';}

  abrir(prov:Provincia|null){
    this.dialog.open(ProvDialogComponent,{width:'460px',data:{prov,deps:this.deps}})
      .afterClosed().subscribe(res=>{
        if(!res)return;
        const op=prov?this.svc.actualizar(prov.id,res):this.svc.crear(res);
        op.pipe(catchError(e=>{this.err(e);return of(null);})).subscribe(r=>{
          if(r!==null){
            this.notify.success(prov?'Provincia actualizada':'Provincia creada', prov?'Se actualizó correctamente':'Se creó correctamente');
            this.cargar();
          }
        });
      });
  }

  borrar(prov:Provincia){
    this.notify.confirm('Eliminar provincia', `¿Está seguro de que desea eliminar "${prov.nombre}"?`, 'Eliminar', 'Cancelar')
      .then(ok => {
        if (!ok) return;
        this.svc.eliminar(prov.id).pipe(catchError(e=>{this.err(e);return of(null);}))
          .subscribe(()=>{
            this.notify.success('Éxito', 'Provincia eliminada correctamente');
            this.cargar();
          });
      });
  }

  private err(e:any){
    this.notify.error('Error', e?.error?.message??'Error al conectar con el servidor');
  }
}
