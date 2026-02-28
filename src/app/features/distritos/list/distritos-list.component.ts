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
import { DistritoService } from '../../../core/services/distrito/distrito.service';
import { ProvinciaService } from '../../../core/services/provincia/provincia.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Distrito, Provincia } from '../../../core/models/models';

/* ── Diálogo ──────────────────────────────────── */
@Component({
  selector:'app-dist-dialog',
  standalone:true,
  imports:[CommonModule,ReactiveFormsModule,MatDialogModule,MatFormFieldModule,MatInputModule,MatSelectModule,MatButtonModule,MatIconModule],
  template:`
    <h2 mat-dialog-title>{{ data.dist?'Editar':'Nuevo' }} Distrito</h2>
    <mat-dialog-content>
      <form [formGroup]="form" style="display:flex;flex-direction:column;gap:4px;padding:8px 0;min-width:360px;">
        <mat-form-field appearance="outline" style="width:100%;">
          <mat-label>Nombre *</mat-label>
          <input matInput formControlName="nombre" placeholder="Nombre del distrito">
          @if(f['nombre'].touched&&f['nombre'].hasError('required')){<mat-error>Requerido</mat-error>}
        </mat-form-field>
        <mat-form-field appearance="outline" style="width:100%;">
          <mat-label>Provincia *</mat-label>
          <mat-select formControlName="idProvincia">
            <mat-option [value]="null">— Seleccione —</mat-option>
            @for(p of data.provs;track p.id){<mat-option [value]="p.id">{{p.nombre}}</mat-option>}
          </mat-select>
          @if(f['idProvincia'].touched&&f['idProvincia'].hasError('required')){<mat-error>Seleccione una provincia</mat-error>}
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="dlg.close(null)">Cancelar</button>
      <button mat-raised-button color="warn" (click)="ok()"><mat-icon>save</mat-icon> Guardar</button>
    </mat-dialog-actions>
  `
})
export class DistDialogComponent implements OnInit {
  dlg=inject(MatDialogRef<DistDialogComponent>);
  fb=inject(FormBuilder);
  form=this.fb.group({nombre:['',Validators.required],idProvincia:[null as number|null,Validators.required]});
  get f(){return this.form.controls;}
  constructor(@Inject(MAT_DIALOG_DATA) public data:{dist:Distrito|null;provs:Provincia[]}){}
  ngOnInit(){if(this.data.dist)this.form.patchValue({nombre:this.data.dist.nombre,idProvincia:this.data.dist.idProvincia});}
  
  ok(){
    if(this.form.invalid){this.form.markAllAsTouched();return;}
    this.dlg.close({
      nombre:(this.form.value.nombre as string).toUpperCase(),
      idProvincia: Number(this.form.value.idProvincia)
    });
  }
}

/* ── Lista ────────────────────────────────────── */
@Component({
  selector:'app-distritos-list',
  standalone:true,
  imports:[
    CommonModule,FormsModule,RouterModule,
    MatTableModule,MatFormFieldModule,MatInputModule,MatSelectModule,
    MatButtonModule,MatIconModule,MatCardModule,
    MatDialogModule,MatTooltipModule,MatProgressSpinnerModule,
  ],
  template:`
    <nav class="bc"><a routerLink="/principal">Principal</a><mat-icon>chevron_right</mat-icon><span>Distritos</span></nav>
    <div class="ph"><h1>Gestión de Distritos</h1>
      <button mat-raised-button color="warn" (click)="abrir(null)"><mat-icon>add</mat-icon> Nuevo</button>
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
        <ng-container matColumnDef="depto"><th mat-header-cell *matHeaderCellDef>Departamento</th><td mat-cell *matCellDef="let r">{{r.nombreDepartamento || '—'}}</td></ng-container>
        <ng-container matColumnDef="prov"><th mat-header-cell *matHeaderCellDef>Provincia</th><td mat-cell *matCellDef="let r">{{r.nombreProvincia || provNombre(r.idProvincia)}}</td></ng-container>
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
export class DistritosListComponent implements OnInit {
  private svc    = inject(DistritoService);
  private provSvc= inject(ProvinciaService);
  private dialog = inject(MatDialog);
  private notify = inject(NotificationService);

  cols=['n','id','nombre','depto','prov','acc'];
  ds=new MatTableDataSource<Distrito>([]);
  all:Distrito[]=[];
  provs:Provincia[]=[];
  busqueda='';
  loading=false;

  ngOnInit(){
    this.cargar();
  }

  cargar() {
    this.loading=true;
    forkJoin({
      d:this.svc.listar().pipe(catchError(()=>of({content:[]as Distrito[]} as any))),
      p:this.provSvc.listar().pipe(catchError(()=>of({content:[]as Provincia[]} as any))),
    }).pipe(finalize(()=>this.loading=false)).subscribe((r: any)=>{
      this.all=r.d.content || [];
      this.ds.data=[...this.all];
      this.provs=r.p.content || [];
      this.filtrar();
    });
  }

  filtrar(){
    const q=this.busqueda.toLowerCase();
    if(!q) {
      this.ds.data = [...this.all];
      return;
    }
    this.ds.data=this.all.filter(d=>d.nombre.toLowerCase().includes(q));
  }

  provNombre(id:number){return this.provs.find(p=>p.id===id)?.nombre??'—';}

  abrir(dist:Distrito|null){
    this.dialog.open(DistDialogComponent,{width:'460px',data:{dist,provs:this.provs}})
      .afterClosed().subscribe(res=>{
        if(!res)return;
        const op=dist?this.svc.actualizar(dist.id,res):this.svc.crear(res);
        op.pipe(catchError(e=>{this.err(e);return of(null);})).subscribe(r=>{
          if(r!==null){
            this.notify.success(dist?'Distrito actualizado':'Distrito creado', dist?'Se actualizó correctamente':'Se creó correctamente');
            this.cargar();
          }
        });
      });
  }

  borrar(dist:Distrito){
    this.notify.confirm('Eliminar distrito', `¿Está seguro de que desea eliminar "${dist.nombre}"?`, 'Eliminar', 'Cancelar')
      .then(ok => {
        if (!ok) return;
        this.svc.eliminar(dist.id).pipe(catchError(e=>{this.err(e);return of(null);}))
          .subscribe(()=>{
            this.notify.success('Éxito', 'Distrito eliminado correctamente');
            this.cargar();
          });
      });
  }

  private err(e:any){
    this.notify.error('Error', e?.error?.message??'Error al conectar con el servidor');
  }
}
