import { HateoasLink } from './common.model';

// ============================================================
// Modelos de Escuela
// ============================================================

export interface Escuela {
  id: number;
  ruc: string;
  nombreEstablecimiento: string;
  direccion: string;
  estado: string;
  idDistrito: number;
  correo: string | null;
  telefono: string | null;
  fechaRegistro: string | null;
}

export interface EscuelaRequest {
  ruc: string;
  nombreEstablecimiento: string;
  direccion: string;
  estado: string;
  idDistrito: number;
  correo?: string | null;
  telefono?: string | null;
}

// --- Respuesta HATEOAS de Spring HATEOAS para escuelas ---
// GET /api/v1/escuelas → PagedModel<EntityModel<EscuelaReponseDTO>>

export interface EscuelaHateoasItem {
  id: number;
  ruc: string;
  nombreEstablecimiento: string;
  direccion: string;
  estado: string;
  idDistrito: number;
  correo: string | null;
  telefono: string | null;
  fechaRegistro: string | null;
  _links: { self: HateoasLink; 'all-escuelas': HateoasLink };
}

export interface EscuelasPagedModel {
  _embedded: { escuelaReponseDTO_List?: EscuelaHateoasItem[]; escuelaReponseDTOList?: EscuelaHateoasItem[]; [key: string]: EscuelaHateoasItem[] | undefined };
  _links: { self: HateoasLink; [key: string]: HateoasLink };
  page: {
    size: number;
    totalElements: number;
    totalPages: number;
    number: number;
  };
}
