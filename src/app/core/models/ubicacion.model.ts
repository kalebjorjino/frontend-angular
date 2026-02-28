// ============================================================
// Modelos de Ubicación Geográfica (Departamento, Provincia, Distrito)
// ============================================================

export interface Departamento {
  id: number;
  nombre: string;
}

export interface DepartamentoRequest {
  nombre: string;
}

export interface Provincia {
  id: number;
  nombre: string;
  idDepartamento: number;
}

export interface ProvinciaRequest {
  nombre: string;
  idDepartamento: number;
}

export interface Distrito {
  id: number;
  nombre: string;
  idProvincia: number;
  nombreProvincia?: string;
  idDepartamento?: number;
  nombreDepartamento?: string;
}

export interface DistritoRequest {
  nombre: string;
  idProvincia: number;
}
