import { Escuela } from '../models/models';

/* ======================================================
   HELPERS
====================================================== */

export function mapEscuela(i: any): Escuela {
  const obj = i?.content ?? i;

  return {
    id: obj.id,
    ruc: obj.ruc,
    nombreEstablecimiento: obj.nombreEstablecimiento,
    direccion: obj.direccion,
    estado: obj.estado,
    idDistrito: obj.idDistrito,
    correo: obj.correo ?? null,
    telefono: obj.telefono ?? null,
    fechaRegistro: obj.fechaRegistro ?? null,
  };
}

export function extractArray(res: any): any[] {
  if (!res) return [];

  if (Array.isArray(res)) return res;

  if (res.content && Array.isArray(res.content)) return res.content;

  if (res._embedded) {
    const key = Object.keys(res._embedded)[0];
    return res._embedded[key] ?? [];
  }

  return [];
}
