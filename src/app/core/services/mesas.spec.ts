import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { Mesa } from '../models/mesa';
import { MesasService } from './mesas';

const BASE = `${environment.apiBaseUrl}/api/mesas`;

function mesa(parcial: Partial<Mesa> = {}): Mesa {
  return {
    id: 1,
    numero: 1,
    capacidad: 4,
    estado: 'LIBRE',
    comensales: 0,
    comandaAbiertaId: null,
    ...parcial,
  };
}

describe('MesasService', () => {
  let service: MesasService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MesasService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carga las mesas con GET /api/mesas', () => {
    service.cargarMesas();

    const req = http.expectOne(BASE);
    expect(req.request.method).toBe('GET');
    expect(service.cargando()).toBe(true);

    req.flush([mesa(), mesa({ id: 2, numero: 2, capacidad: 2 })]);

    expect(service.cargando()).toBe(false);
    expect(service.mesas().length).toBe(2);
    expect(service.mesas()[0].numero).toBe(1);
    expect(service.error()).toBeNull();
  });

  it('expone el mensaje del backend cuando falla la carga', () => {
    service.cargarMesas();
    http.expectOne(BASE).error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });

    expect(service.error()).toContain('No se pudo contactar al servidor');
    expect(service.mesas()).toEqual([]);
  });

  it('manda la cantidad de comensales al ocupar', () => {
    service.ocupar(1, 4).subscribe();

    const req = http.expectOne(`${BASE}/1/ocupar`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ comensales: 4 });

    req.flush(mesa({ estado: 'OCUPADA', comensales: 4 }));
    expect(service.accionEnCurso()).toBe(false);
  });

  it('actualiza la mesa en la lista tras ocuparla', () => {
    service.cargarMesas();
    http.expectOne(BASE).flush([mesa(), mesa({ id: 2, numero: 2 })]);

    service.ocupar(1, 3).subscribe();
    http.expectOne(`${BASE}/1/ocupar`).flush(mesa({ estado: 'OCUPADA', comensales: 3 }));

    expect(service.mesas()[0].estado).toBe('OCUPADA');
    expect(service.mesas()[0].comensales).toBe(3);
    expect(service.mesas()[1].estado).toBe('LIBRE');
  });

  it('muestra el message del backend ante un 409 al ocupar y no emite', () => {
    let emitio = false;
    service.ocupar(1, 2).subscribe(() => (emitio = true));

    http.expectOne(`${BASE}/1/ocupar`).flush(
      { status: 409, error: 'Conflict', message: 'La mesa 1 ya está ocupada', timestamp: '', path: '' },
      { status: 409, statusText: 'Conflict' },
    );

    expect(service.errorAccion()).toBe('La mesa 1 ya está ocupada');
    expect(emitio).toBe(false);
    expect(service.accionEnCurso()).toBe(false);
  });

  it('muestra el message del backend ante un 400 al ocupar', () => {
    service.ocupar(1, 9).subscribe();
    http.expectOne(`${BASE}/1/ocupar`).flush(
      { status: 400, error: 'Bad Request', message: 'comensales no puede superar la capacidad', timestamp: '', path: '' },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(service.errorAccion()).toBe('comensales no puede superar la capacidad');
  });

  it('libera una mesa con POST /api/mesas/{id}/liberar', () => {
    service.cargarMesas();
    http.expectOne(BASE).flush([mesa({ estado: 'OCUPADA', comensales: 2 })]);

    service.liberar(1).subscribe();
    const req = http.expectOne(`${BASE}/1/liberar`);
    expect(req.request.method).toBe('POST');
    req.flush(mesa({ estado: 'LIBRE', comensales: 0 }));

    expect(service.mesas()[0].estado).toBe('LIBRE');
    expect(service.mesas()[0].comensales).toBe(0);
  });

  it('un 409 al liberar no borra las mesas ya cargadas', () => {
    service.cargarMesas();
    http.expectOne(BASE).flush([mesa({ estado: 'OCUPADA', comensales: 2, comandaAbiertaId: 5 })]);

    service.liberar(1).subscribe();
    http.expectOne(`${BASE}/1/liberar`).flush(
      { status: 409, error: 'Conflict', message: 'La mesa 1 tiene una comanda abierta', timestamp: '', path: '' },
      { status: 409, statusText: 'Conflict' },
    );

    expect(service.errorAccion()).toBe('La mesa 1 tiene una comanda abierta');
    expect(service.mesas().length).toBe(1);
    expect(service.mesas()[0].estado).toBe('OCUPADA');
  });

  it('no dispara una segunda carga mientras hay una en curso', () => {
    service.cargarMesas();
    service.cargarMesas();

    http.expectOne(BASE).flush([mesa()]);
    expect(service.mesas().length).toBe(1);
  });

  it('conserva el error de la acción cuando se recarga la grilla', () => {
    service.cargarMesas();
    http.expectOne(BASE).flush([mesa({ estado: 'OCUPADA', comensales: 2, comandaAbiertaId: 5 })]);

    service.liberar(1).subscribe();
    http.expectOne(`${BASE}/1/liberar`).flush(
      { status: 409, error: 'Conflict', message: 'La mesa 1 tiene una comanda abierta', timestamp: '', path: '' },
      { status: 409, statusText: 'Conflict' },
    );

    service.cargarMesas();
    http.expectOne(BASE).flush([mesa({ estado: 'OCUPADA', comensales: 2, comandaAbiertaId: 5 })]);

    expect(service.errorAccion()).toBe('La mesa 1 tiene una comanda abierta');
    expect(service.error()).toBeNull();
  });

  it('encuentra una mesa por id', () => {
    service.cargarMesas();
    http.expectOne(BASE).flush([mesa(), mesa({ id: 7, numero: 7 })]);

    expect(service.mesaPorId(7)?.numero).toBe(7);
    expect(service.mesaPorId(99)).toBeUndefined();
  });
});
