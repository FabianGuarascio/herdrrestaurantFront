import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { MovimientoStock } from '../models/movimiento-stock';
import { Producto } from '../models/producto';
import { StockService } from './stock';

const URL = `${environment.apiBaseUrl}/api/stock`;

const PRODUCTOS: Producto[] = [
  { id: 1, nombre: 'Coca-Cola', categoria: 'BEBIDA', precio: 1500.0, stock: 0 },
  { id: 3, nombre: 'Cerveza artesanal', categoria: 'BEBIDA', precio: 2800.0, stock: 12 },
  { id: 6, nombre: 'Ensalada César', categoria: 'COMIDA', precio: 6200.0, stock: 2 },
];

describe('StockService', () => {
  let service: StockService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StockService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carga el stock con GET /api/stock y separa por categoría', () => {
    service.cargar();
    expect(service.cargando()).toBe(true);

    const req = http.expectOne(URL);
    expect(req.request.method).toBe('GET');
    req.flush(PRODUCTOS);

    expect(service.cargando()).toBe(false);
    expect(service.productos()).toEqual(PRODUCTOS);
    expect(service.bebidas().map((p) => p.nombre)).toEqual(['Coca-Cola', 'Cerveza artesanal']);
    expect(service.comidas().map((p) => p.nombre)).toEqual(['Ensalada César']);
  });

  it('expone el error cuando el backend no responde', () => {
    service.cargar();
    http.expectOne(URL).error(new ProgressEvent('error'), { status: 0, statusText: '' });

    expect(service.cargando()).toBe(false);
    expect(service.error()).toContain('No se pudo contactar al servidor');
    expect(service.productos()).toEqual([]);
  });

  it('repone con POST /api/stock/{id}/ingreso y pisa el producto con la respuesta', () => {
    service.cargar();
    http.expectOne(URL).flush(PRODUCTOS);

    let emitido: Producto | undefined;
    service.reponer(1, 12).subscribe((p) => (emitido = p));
    expect(service.ingresandoId()).toBe(1);

    const req = http.expectOne(`${URL}/1/ingreso`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ cantidad: 12 });
    req.flush({ ...PRODUCTOS[0], stock: 12 });

    expect(emitido?.stock).toBe(12);
    expect(service.productos()[0].stock).toBe(12);
    expect(service.productos()[1]).toEqual(PRODUCTOS[1]);
    expect(service.ingresandoId()).toBeNull();
  });

  it('muestra el message del 400 y no toca el stock', () => {
    service.cargar();
    http.expectOne(URL).flush(PRODUCTOS);

    service.reponer(1, 1).subscribe();
    http.expectOne(`${URL}/1/ingreso`).flush(
      {
        timestamp: '2026-12-20T01:15:00Z',
        status: 400,
        error: 'Bad Request',
        message: 'La cantidad debe ser al menos 1',
        path: '/api/stock/1/ingreso',
      },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(service.errorIngreso()).toBe('La cantidad debe ser al menos 1');
    expect(service.productos()).toEqual(PRODUCTOS);
    expect(service.ingresandoId()).toBeNull();
  });

  it('pide los movimientos y respeta el orden del backend', () => {
    const movimientos: MovimientoStock[] = [
      {
        id: 8,
        productoId: 1,
        nombreProducto: 'Coca-Cola',
        tipo: 'CONSUMO',
        cantidad: 2,
        stockResultante: 22,
        fecha: '2026-12-20T02:00:00Z',
      },
      {
        id: 7,
        productoId: 1,
        nombreProducto: 'Coca-Cola',
        tipo: 'INGRESO',
        cantidad: 12,
        stockResultante: 24,
        fecha: '2026-12-20T01:15:00Z',
      },
    ];
    let recibidos: MovimientoStock[] = [];
    service.movimientos(1).subscribe((m) => (recibidos = m));

    const req = http.expectOne(`${URL}/1/movimientos`);
    expect(req.request.method).toBe('GET');
    req.flush(movimientos);

    expect(recibidos.map((m) => m.id)).toEqual([8, 7]);
  });
});
