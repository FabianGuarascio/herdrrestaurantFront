import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models/api-error';

function tieneMessage(body: unknown): body is ApiError {
  if (typeof body !== 'object' || body === null) {
    return false;
  }
  const message = (body as { message?: unknown }).message;
  return typeof message === 'string' && message.trim().length > 0;
}

/**
 * Traduce una respuesta de error del backend al texto que ve el mozo.
 *
 * Cuando el backend manda el `message` del contrato (400 / 404 / 409) se muestra ese texto
 * tal cual. Solo cuando no hay `message` utilizable se cae a un texto generico.
 */
export function mensajeDeError(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (tieneMessage(err.error)) {
      return err.error.message;
    }
    if (err.status === 0) {
      return 'No se pudo contactar al servidor. Verificá que el backend esté levantado.';
    }
    return `El servidor respondió con un error (${err.status}).`;
  }
  return 'Ocurrió un error inesperado.';
}
