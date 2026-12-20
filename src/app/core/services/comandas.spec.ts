import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { Comanda } from '../models/comanda';
import { ComandasService } from './comandas';

const BASE = `${environment.apiBaseUrl}/api/comandas`;

function comanda(parcial: Partial<Comanda> = {}): Comanda {
  return {
    id: 5,
    mesaId: 1,
    estado: 'ABIERTA',
    items: [
      {
        id: 10,
        productoId: 1,
        nombreProducto: 'Coca-Cola',
        precioUnitario: 1500.0,
        cantidad: 2,
        subtotal: 3000.0,
      },
    ],
    total: 3000.0,
    creadaEn: '2026-12-19T21:30:00Z',
    ...parcial,
  };
}

describe('ComandasService', () => {
  let service: ComandasService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ComandasService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('obtiene una comanda con GET /api/comandas/{id}', () => {
    service.obtener(5).subscribe();

    const req = http.expectOne(`${BASE}/5`);
    expect(req.request.method).toBe('GET');
    req.flush(comanda());

    expect(service.comanda()?.id).toBe(5);
    expect(service.comanda()?.total).toBe(3000.0);
    expect(service.cargando()).toBe(false);
  });

  it('muestra el message del backend ante un 404', () => {
    service.obtener(99).subscribe();
    http.expectOne(`${BASE}/99`).flush(
      { status: 404, error: 'Not Found', message: 'No existe la comanda 99', timestamp: '', path: '' },
      { status: 404, statusText: 'Not Found' },
    );

    expect(service.error()).toBe('No existe la comanda 99');
    expect(service.comanda()).toBeNull();
  });

  it('crea la comanda con mesaId e items', () => {
    service.crear(1, [{ productoId: 1, cantidad: 2 }]).subscribe();

    const req = http.expectOne(BASE);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ mesaId: 1, items: [{ productoId: 1, cantidad: 2 }] });

    req.flush(comanda(), { status: 201, statusText: 'Created' });
    expect(service.comanda()?.items.length).toBe(1);
  });

  it('muestra el message del backend ante un 409 al crear y no emite', () => {
    let emitio = false;
    service.crear(1, [{ productoId: 1, cantidad: 1 }]).subscribe(() => (emitio = true));

    http.expectOne(BASE).flush(
      { status: 409, error: 'Conflict', message: 'La mesa 1 ya tiene una comanda abierta', timestamp: '', path: '' },
      { status: 409, statusText: 'Conflict' },
    );

    expect(service.errorAccion()).toBe('La mesa 1 ya tiene una comanda abierta');
    expect(emitio).toBe(false);
    expect(service.accionEnCurso()).toBe(false);
  });

  it('agrega un item con POST /api/comandas/{id}/items', () => {
    service.agregarItem(5, 3, 1).subscribe();

    const req = http.expectOne(`${BASE}/5/items`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ productoId: 3, cantidad: 1 });

    req.flush(comanda({ total: 4500.0 }));
    expect(service.comanda()?.total).toBe(4500.0);
  });

  it('muestra el message del backend cuando la comanda está cerrada', () => {
    service.agregarItem(5, 3, 1).subscribe();
    http.expectOne(`${BASE}/5/items`).flush(
      { status: 409, error: 'Conflict', message: 'La comanda 5 está cerrada', timestamp: '', path: '' },
      { status: 409, statusText: 'Conflict' },
    );

    expect(service.errorAccion()).toBe('La comanda 5 está cerrada');
  });

  it('cierra la comanda con POST /api/comandas/{id}/cerrar', () => {
    service.cerrar(5).subscribe();

    const req = http.expectOne(`${BASE}/5/cerrar`);
    expect(req.request.method).toBe('POST');
    req.flush(comanda({ estado: 'CERRADA' }));

    expect(service.comanda()?.estado).toBe('CERRADA');
  });

  it('limpia la comanda y el error', () => {
    service.obtener(5).subscribe();
    http.expectOne(`${BASE}/5`).flush(comanda());

    service.limpiar();
    expect(service.comanda()).toBeNull();
    expect(service.error()).toBeNull();
  });
});
