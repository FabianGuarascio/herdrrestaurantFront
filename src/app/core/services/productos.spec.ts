import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { Producto } from '../models/producto';
import { ProductosService } from './productos';

const URL = `${environment.apiBaseUrl}/api/productos`;

const PRODUCTOS: Producto[] = [
  { id: 1, nombre: 'Coca-Cola', categoria: 'BEBIDA', precio: 1500.0, stock: 24 },
  { id: 2, nombre: 'Agua mineral', categoria: 'BEBIDA', precio: 1200.0, stock: 24 },
  { id: 4, nombre: 'Milanesa con papas', categoria: 'COMIDA', precio: 8500.0, stock: 10 },
];

describe('ProductosService', () => {
  let service: ProductosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('carga los productos con GET /api/productos', () => {
    service.cargarProductos();

    const req = http.expectOne(URL);
    expect(req.request.method).toBe('GET');
    req.flush(PRODUCTOS);

    expect(service.productos().length).toBe(3);
    expect(service.cargando()).toBe(false);
  });

  it('separa bebidas de comidas', () => {
    service.cargarProductos();
    http.expectOne(URL).flush(PRODUCTOS);

    expect(service.bebidas().map((p) => p.nombre)).toEqual(['Coca-Cola', 'Agua mineral']);
    expect(service.comidas().map((p) => p.nombre)).toEqual(['Milanesa con papas']);
  });

  it('no vuelve a pedir el menú si ya lo tiene', () => {
    service.cargarProductos();
    http.expectOne(URL).flush(PRODUCTOS);

    service.cargarProductos();
    http.expectNone(URL);
  });

  it('expone el error cuando falla la carga', () => {
    service.cargarProductos();
    http.expectOne(URL).flush(
      { status: 500, error: 'Server Error', message: '', timestamp: '', path: '' },
      { status: 500, statusText: 'Server Error' },
    );

    expect(service.error()).toContain('500');
    expect(service.productos()).toEqual([]);
  });
});
