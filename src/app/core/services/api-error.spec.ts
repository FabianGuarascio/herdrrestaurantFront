import { HttpErrorResponse } from '@angular/common/http';
import { mensajeDeError } from './api-error';

describe('mensajeDeError', () => {
  it('usa el message del backend en un 409', () => {
    const err = new HttpErrorResponse({
      status: 409,
      statusText: 'Conflict',
      url: 'http://localhost:8080/api/comandas',
      error: {
        timestamp: '2026-12-19T21:30:00Z',
        status: 409,
        error: 'Conflict',
        message: 'La mesa 1 ya tiene una comanda abierta',
        path: '/api/comandas',
      },
    });

    expect(mensajeDeError(err)).toBe('La mesa 1 ya tiene una comanda abierta');
  });

  it('usa el message del backend en un 400', () => {
    const err = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
      error: { message: 'comensales debe estar entre 1 y 4' },
    });

    expect(mensajeDeError(err)).toBe('comensales debe estar entre 1 y 4');
  });

  it('avisa que no se pudo contactar al servidor cuando el status es 0', () => {
    const err = new HttpErrorResponse({ status: 0, statusText: 'Unknown Error', error: null });

    expect(mensajeDeError(err)).toContain('No se pudo contactar al servidor');
  });

  it('incluye el status cuando el error no trae message', () => {
    const err = new HttpErrorResponse({ status: 500, statusText: 'Server Error', error: '' });

    expect(mensajeDeError(err)).toBe('El servidor respondió con un error (500).');
  });

  it('ignora un message vacío y cae al texto genérico', () => {
    const err = new HttpErrorResponse({ status: 404, statusText: 'Not Found', error: { message: '   ' } });

    expect(mensajeDeError(err)).toBe('El servidor respondió con un error (404).');
  });

  it('maneja un error que no es HttpErrorResponse', () => {
    expect(mensajeDeError(new Error('boom'))).toBe('Ocurrió un error inesperado.');
  });
});
