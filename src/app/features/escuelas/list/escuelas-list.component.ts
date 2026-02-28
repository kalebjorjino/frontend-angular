import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormsModule, FormControl } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';

import { forkJoin, catchError, of, finalize, Observable } from 'rxjs';
import { startWith, map } from 'rxjs/operators';

import { EscuelaService } from '../../../core/services/escuela/escuela.service';
import { DepartamentoService } from '../../../core/services/departamento/departamento.service';
import { ProvinciaService } from '../../../core/services/provincia/provincia.service';
import { DistritoService } from '../../../core/services/distrito/distrito.service';

import { NotificationService } from '../../../core/services/notification.service';
import { CsvExportService } from '../../../core/services/csv-export.service';
import { Escuela, Departamento, Provincia, Distrito } from '../../../core/models/models';

import { EscuelaDialogComponent } from '../dialog/escuela-dialog.component';

@Component({
  selector: 'app-escuelas-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule,
    MatChipsModule,
    MatTooltipModule,
    MatRadioModule,
    MatProgressSpinnerModule,
    MatAutocompleteModule
  ],
  templateUrl: './escuelas-list.component.html',
  styleUrls: ['./escuelas-list.component.scss']
})
export class EscuelasListComponent implements OnInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // Servicios
  private escSvc  = inject(EscuelaService);
  private depSvc  = inject(DepartamentoService);
  private provSvc = inject(ProvinciaService);
  private distSvc = inject(DistritoService);
  private dialog  = inject(MatDialog);
  private notify  = inject(NotificationService);
  private csvSvc  = inject(CsvExportService);
  private fb      = inject(FormBuilder);

  // Datos maestros
  departamentos: Departamento[] = [];
  todasProvincias: Provincia[]  = [];
  todosDistritos:  Distrito[]   = [];
  
  // Datos filtrados
  provsFiltradas:  Provincia[]  = [];
  
  // Autocompletado Distrito
  distritoCtrl = new FormControl('');
  filteredDistritos!: Observable<Distrito[]>;

  // Tabla
  cols = ['n','ruc','nombreEstablecimiento','direccion','correo','telefono','estado','acciones'];
  dataSource = new MatTableDataSource<Escuela>([]);

  // Paginación
  totalElements = 0;
  pageSize  = 10;
  pageIndex = 0;

  // Estado UI
  loading  = false;
  searched = false;
  modo: 'estandar' | 'rapida' = 'estandar';

  private lastFilters: {
    departamento?: string;
    provincia?: string;
    distrito?: string;
    nombre?: string;
  } = {};

  filtroForm = this.fb.group({
    depId:  [''],
    provId: [''], // Ya no está disabled
    distId: [''], // Ya no está disabled
    nombre: [''],
    termino: [''],
  });

  ngOnInit() {
    this.cargarMaestros();
    this.setupDistritoFilter();
  }

  private cargarMaestros() {
    forkJoin({
      deps:  this.depSvc.listar(0, 200).pipe(catchError(() => of({ content: [] as Departamento[] }))),
      provs: this.provSvc.listar(0, 500).pipe(catchError(() => of({ content: [] as Provincia[] }))),
      dists: this.distSvc.listar(0, 2000).pipe(catchError(() => of({ content: [] as Distrito[] }))),
    }).subscribe(r => {
      this.departamentos   = r.deps.content || [];
      this.todasProvincias = r.provs.content || [];
      this.todosDistritos  = r.dists.content || [];

      // Inicialmente, las provincias filtradas son TODAS (para permitir búsqueda individual)
      this.provsFiltradas = [...this.todasProvincias];
      
      // Trigger inicial del filtro de distritos
      this.distritoCtrl.setValue(''); 

      this.loadPage();
    });
  }

  private setupDistritoFilter() {
    this.filteredDistritos = this.distritoCtrl.valueChanges.pipe(
      startWith(''),
      map(value => {
        const name = typeof value === 'string' ? value : (value as any)?.nombre;
        return this._filterDistritos(name as string);
      })
    );
  }

  private _filterDistritos(name: string): Distrito[] {
    const filterValue = (name || '').toLowerCase();
    
    // 1. Filtrar por contexto (si hay provincia o departamento seleccionado)
    let listaBase = this.todosDistritos;
    
    const depId  = Number(this.filtroForm.get('depId')?.value);
    const provId = Number(this.filtroForm.get('provId')?.value);

    if (provId) {
      listaBase = listaBase.filter(d => d.idProvincia === provId);
    } else if (depId) {
      listaBase = listaBase.filter(d => d.idDepartamento === depId);
    }

    // 2. Filtrar por texto
    return listaBase.filter(option => option.nombre.toLowerCase().includes(filterValue));
  }

  displayDistrito(dist: Distrito): string {
    return dist && dist.nombre ? dist.nombre : '';
  }

  onDistritoSelected(event: MatAutocompleteSelectedEvent) {
    const dist = event.option.value as Distrito;
    this.filtroForm.patchValue({ distId: String(dist.id) });
  }

  // ================= CASCADA INTELIGENTE =================

  onDepChange() {
    const id = Number(this.filtroForm.get('depId')?.value) || 0;

    // Si selecciono departamento, filtro las provincias, pero NO borro el distrito si no quiero
    // Para ser consistentes, si cambio el contexto superior, lo ideal es limpiar los hijos
    this.filtroForm.patchValue({ provId: '', distId: '' });
    this.distritoCtrl.setValue('');

    if (id) {
      this.provsFiltradas = this.todasProvincias.filter(p => p.idDepartamento === id);
    } else {
      // Si quito el departamento, muestro TODAS las provincias de nuevo
      this.provsFiltradas = [...this.todasProvincias];
    }
  }

  onProvChange() {
    const id = Number(this.filtroForm.get('provId')?.value) || 0;
    
    // Al cambiar provincia, limpio distrito
    this.filtroForm.patchValue({ distId: '' });
    this.distritoCtrl.setValue('');
    
    // Nota: No filtramos la lista de distritos aquí manualmente, 
    // el pipe 'filteredDistritos' lo hará automáticamente al leer el 'provId' del form.
    
    // Opcional: Si selecciono una provincia y NO tengo departamento seleccionado, 
    // podría auto-seleccionar el departamento. (Lo dejaremos manual para ser "individual")
  }

  // ================= BUSCAR =================

  buscar() {
    this.loading  = true;
    this.searched = true;
    this.pageIndex = 0;

    const depId  = Number(this.filtroForm.get('depId')?.value)  || undefined;
    const provId = Number(this.filtroForm.get('provId')?.value) || undefined;
    const distId = Number(this.filtroForm.get('distId')?.value) || undefined;
    const nombre = this.filtroForm.get('nombre')?.value || undefined;
    const termino = this.filtroForm.get('termino')?.value || undefined;

    const departamento = this.departamentos.find(d => d.id === depId)?.nombre;
    const provincia    = this.todasProvincias.find(p => p.id === provId)?.nombre;
    const distrito     = this.todosDistritos.find(d => d.id === distId)?.nombre;

    this.lastFilters = { departamento, provincia, distrito, nombre };

    if (termino) {
      this.escSvc.buscarGlobal(termino).pipe(
        catchError(e => { this.onError(e); return of([] as Escuela[]); }),
        finalize(() => this.loading = false)
      ).subscribe(data => {
        this.dataSource.data = data;
        this.totalElements   = data.length;
        if (this.paginator) this.dataSource.paginator = this.paginator;
      });
      return;
    }

    if (this.modo === 'rapida') {
      this.escSvc.buscar(departamento, provincia, distrito, nombre).pipe(
        catchError(e => { this.onError(e); return of([] as Escuela[]); }),
        finalize(() => this.loading = false)
      ).subscribe(data => {
        this.dataSource.data = data;
        this.totalElements   = data.length;
        if (this.paginator) this.dataSource.paginator = this.paginator;
      });
    } else {
      this.loadPage(departamento, provincia, distrito, nombre);
    }
  }

  private loadPage(
    departamento?: string,
    provincia?: string,
    distrito?: string,
    nombre?: string
  ) {
    this.loading = true;

    departamento = departamento ?? this.lastFilters.departamento;
    provincia    = provincia ?? this.lastFilters.provincia;
    distrito     = distrito ?? this.lastFilters.distrito;
    nombre       = nombre ?? this.lastFilters.nombre;

    if (departamento || provincia || distrito || nombre) {
      // Búsqueda filtrada (devuelve array directo)
      this.escSvc.buscar(departamento, provincia, distrito, nombre).pipe(
        catchError(e => {
          this.onError(e);
          return of([] as Escuela[]);
        }),
        finalize(() => this.loading = false)
      ).subscribe(data => {
        this.dataSource.data = data;
        this.totalElements   = data.length;
        if (this.paginator) this.dataSource.paginator = this.paginator;
      });
    } else {
      // Listado paginado (devuelve objeto paginado)
      this.escSvc.listar(this.pageIndex, this.pageSize).pipe(
        catchError(e => {
          this.onError(e);
          return of({ content: [], totalElements: 0, totalPages: 0, number: 0 });
        }),
        finalize(() => this.loading = false)
      ).subscribe(data => {
        this.dataSource.data = data.content ?? [];
        this.totalElements   = data.totalElements ?? 0;
        if (this.paginator) this.dataSource.paginator = this.paginator;
      });
    }
  }

  onPageChange(e: PageEvent) {
    this.pageIndex = e.pageIndex;
    this.pageSize  = e.pageSize;
    this.loadPage();
  }

  limpiar() {
    this.filtroForm.reset({
      depId: '',
      provId: '',
      distId: '',
      nombre: '',
      termino: ''
    });
    this.distritoCtrl.setValue('');

    // Restaurar listas completas
    this.provsFiltradas = [...this.todasProvincias];
    
    this.dataSource.data = [];
    this.totalElements   = 0;

    this.lastFilters = {};
    this.searched = false;

    this.loadPage();
  }

  exportarCSV() {
    const rows = this.dataSource.data;

    if (!rows.length) {
      this.notify.warning('Sin datos', 'No hay datos para exportar');
      return;
    }

    const headers = ['ID', 'RUC', 'Nombre', 'Dirección', 'Correo', 'Teléfono', 'Estado'];

    this.csvSvc.exportToCsv(
      rows,
      'escuelas_conductores',
      headers,
      (r) => [
        r.id,
        r.ruc,
        r.nombreEstablecimiento,
        r.direccion,
        r.correo,
        r.telefono,
        r.estado
      ]
    );

    this.notify.success('Éxito', 'Archivo exportado correctamente');
  }

  abrirDialogEscuela(escuela: Escuela | null) {
    const ref = this.dialog.open(EscuelaDialogComponent, {
      width: '560px',
      disableClose: true,
      data: { escuela, distritos: this.todosDistritos }
    });

    ref.afterClosed().subscribe(payload => {
      if (!payload) return;

      const obs = escuela
        ? this.escSvc.actualizar(escuela.id, payload)
        : this.escSvc.crear(payload);

      obs.pipe(
        catchError(e => { this.onError(e); return of(null); })
      ).subscribe(r => {
        if (r !== null) {
          this.notify.success(
            escuela ? 'Escuela actualizada' : 'Escuela creada',
            escuela ? 'La escuela se actualizó correctamente'
                    : 'La escuela se creó correctamente'
          );
          this.buscar();
        }
      });
    });
  }

  eliminarEscuela(e: Escuela) {
    this.notify.confirm(
      'Eliminar escuela',
      `¿Está seguro de que desea eliminar "${e.nombreEstablecimiento}"?`,
      'Eliminar',
      'Cancelar'
    ).then(ok => {
      if (!ok) return;

      this.escSvc.eliminar(e.id).pipe(
        catchError(err => { this.onError(err); return of(null); })
      ).subscribe(() => {
        this.notify.success('Éxito', 'Escuela eliminada correctamente');
        this.buscar();
      });
    });
  }

  private onError(e: any) {
    const msg =
      e?.error?.message ??
      e?.message ??
      'Error al comunicarse con el servidor';

    this.notify.error('Error', msg);
  }
}
