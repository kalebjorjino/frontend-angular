import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { forkJoin, catchError, of } from 'rxjs';

// Importaciones corregidas
import { EscuelaService } from '../../core/services/escuela/escuela.service';
import { DepartamentoService } from '../../core/services/departamento/departamento.service';
import { ProvinciaService } from '../../core/services/provincia/provincia.service';
import { DistritoService } from '../../core/services/distrito/distrito.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <h1 class="page-title">Panel Principal</h1>
    <div class="stats-grid">
      @for (s of stats; track s.label) {
        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon" [style.background]="s.color"><mat-icon>{{ s.icon }}</mat-icon></div>
            <div>
              <div class="stat-val">{{ s.value }}</div>
              <div class="stat-lbl">{{ s.label }}</div>
            </div>
          </mat-card-content>
        </mat-card>
      }
    </div>
    <mat-card>
      <mat-card-content>
        <h3 class="quick-title">Acceso rápido</h3>
        <div class="quick-row">
          <button mat-raised-button color="warn"  routerLink="/escuelas">
            <mat-icon>school</mat-icon> Escuelas de conductores
          </button>
          <button mat-raised-button class="btn-gray" routerLink="/departamentos">
            <mat-icon>location_city</mat-icon> Departamentos
          </button>
          <button mat-raised-button class="btn-gray" routerLink="/provincias">
            <mat-icon>map</mat-icon> Provincias
          </button>
          <button mat-raised-button class="btn-gray" routerLink="/distritos">
            <mat-icon>place</mat-icon> Distritos
          </button>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    .page-title { font-size:22px; font-weight:400; margin-bottom:24px; }
    .stats-grid  { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:16px; margin-bottom:24px; }
    mat-card-content { display:flex; align-items:center; gap:16px; padding:20px; }
    .stat-icon { width:48px; height:48px; border-radius:50%; display:flex; align-items:center; justify-content:center;
                 mat-icon { color:#fff; } }
    .stat-val  { font-size:28px; font-weight:700; }
    .stat-lbl  { font-size:12px; color:#757575; }
    .quick-title { font-size:16px; font-weight:500; margin-bottom:14px; }
    .quick-row   { display:flex; gap:12px; flex-wrap:wrap; }
    .btn-gray    { background:#546e7a; color:#fff; }
  `]
})
export class HomeComponent implements OnInit {
  private esc  = inject(EscuelaService);
  private dep  = inject(DepartamentoService);
  private prov = inject(ProvinciaService);
  private dist = inject(DistritoService);

  stats = [
    { label: 'Escuelas',     icon: 'school',        color: '#c62828', value: '…' },
    { label: 'Departamentos',icon: 'location_city',  color: '#1565c0', value: '…' },
    { label: 'Provincias',   icon: 'map',            color: '#2e7d32', value: '…' },
    { label: 'Distritos',    icon: 'place',          color: '#e65100', value: '…' },
  ];

  ngOnInit() {
    forkJoin({
      e: this.esc.listar(0,1).pipe(catchError(()=>of(null))),
      d: this.dep.listar(0,1).pipe(catchError(()=>of(null))),
      p: this.prov.listar(0,1).pipe(catchError(()=>of(null))),
      di:this.dist.listar(0,1).pipe(catchError(()=>of(null))),
    }).subscribe((res: any) => {
      const { e, d, p, di } = res;
      this.stats[0].value = String(e?.totalElements ?? '—');
      this.stats[1].value = String(d?.totalElements ?? '—');
      this.stats[2].value = String(p?.totalElements ?? '—');
      this.stats[3].value = String(di?.totalElements ?? '—');
    });
  }
}
