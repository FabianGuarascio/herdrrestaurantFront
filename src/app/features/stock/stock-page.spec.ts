import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { Producto } from '../../core/models/producto';
import { StockPage } from './stock-page';

const URL = `${environment.apiBaseUrl}/api/stock`;

const PRODUCTOS: Producto[] = [
  { id: 1, nombre: 'Coca-Cola', categoria: 'BEBIDA', precio: 1500.0, stock: 0 },
  { id: 3, nombre: 'Cerveza artesanal', categoria: 'BEBIDA', precio: 2800.0, stock: 12 },
  { id: 6, nombre: 'Ensalada César', categoria: 'COMIDA', precio: 6200.0, stock: 3 },
];

describe('StockPage', () => {
  let fixture: ComponentFixture<StockPage>;
  let http: HttpTestingController;

  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function texto(): string {
    return root().textContent ?? '';
  }

  function fila(nombre: string): HTMLElement {
    return Array.from(root().querySelectorAll<HTMLElement>('li.producto')).find((li) =>
      li.textContent?.includes(nombre),
    ) as HTMLElement;
  }

  function boton(contenedor: HTMLElement, parte: string): HTMLButtonElement | undefined {
    return Array.from(contenedor.querySelectorAll('button')).find((b) =>
      b.textContent?.includes(parte),
    );
  }

  async function montarConProductos(productos: Producto[] = PRODUCTOS): Promise<void> {
    fixture = TestBed.createComponent(StockPage);
    await fixture.whenStable();
    http.expectOne(URL).flush(productos);
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('muestra el estado de carga mientras pide el stock', async () => {
    fixture = TestBed.createComponent(StockPage);
    await fixture.whenStable();

    expect(root().querySelector('[role="status"].texto-suave')?.textContent).toContain(
      'Cargando stock',
    );
    http.expectOne(URL).flush([]);
  });

  it('separa los productos por categoría', async () => {
    await montarConProductos();

    const titulos = Array.from(root().querySelectorAll('h3')).map((h) => h.textContent?.trim());
    expect(titulos).toEqual(['Bebidas', 'Comidas']);

    const [bebidas, comidas] = Array.from(root().querySelectorAll('section.stock__grupo'));
    expect(bebidas.textContent).toContain('Coca-Cola');
    expect(bebidas.textContent).toContain('Cerveza artesanal');
    expect(comidas.textContent).toContain('Ensalada César');
    expect(comidas.textContent).not.toContain('Coca-Cola');
  });

  it('indica en texto el nivel de cada producto, no solo con color', async () => {
    await montarConProductos();

    expect(fila('Coca-Cola').textContent).toContain('Sin stock');
    expect(fila('Coca-Cola').classList).toContain('producto--sin-stock');
    expect(fila('Ensalada César').textContent).toContain('Stock bajo');
    expect(fila('Ensalada César').classList).toContain('producto--bajo');
    expect(fila('Cerveza artesanal').textContent).toContain('Disponible');
    expect(fila('Cerveza artesanal').textContent).toContain('12 unidades');
  });

  it('no muestra un grupo vacío', async () => {
    await montarConProductos([PRODUCTOS[0]]);
    const titulos = Array.from(root().querySelectorAll('h3')).map((h) => h.textContent?.trim());
    expect(titulos).toEqual(['Bebidas']);
  });

  it('avisa cuando no hay productos', async () => {
    await montarConProductos([]);
    expect(texto()).toContain('No hay productos cargados');
  });

  it('muestra el error y reintenta', async () => {
    fixture = TestBed.createComponent(StockPage);
    await fixture.whenStable();
    http.expectOne(URL).error(new ProgressEvent('error'), { status: 0, statusText: '' });
    await fixture.whenStable();

    const alerta = root().querySelector('[role="alert"]') as HTMLElement;
    expect(alerta.textContent).toContain('No se pudo contactar al servidor');
    expect(root().querySelector('li.producto')).toBeNull();

    boton(alerta, 'Reintentar')?.click();
    await fixture.whenStable();
    http.expectOne(URL).flush(PRODUCTOS);
    await fixture.whenStable();

    expect(root().querySelector('[role="alert"]')).toBeNull();
    expect(texto()).toContain('Coca-Cola');
  });

  it('repone stock y muestra el stock que devuelve el backend', async () => {
    await montarConProductos();

    const reponer = boton(fila('Coca-Cola'), 'Reponer') as HTMLButtonElement;
    expect(reponer.getAttribute('aria-label')).toBe('Reponer Coca-Cola');
    reponer.click();
    await fixture.whenStable();

    const input = fila('Coca-Cola').querySelector('input') as HTMLInputElement;
    expect(document.activeElement).toBe(input);
    input.value = '12';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    boton(fila('Coca-Cola'), 'Confirmar')?.click();
    await fixture.whenStable();

    const req = http.expectOne(`${URL}/1/ingreso`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ cantidad: 12 });
    req.flush({ ...PRODUCTOS[0], stock: 12 });
    await fixture.whenStable();

    expect(fila('Coca-Cola').textContent).toContain('12 unidades');
    expect(fila('Coca-Cola').textContent).toContain('Disponible');
    expect(fila('Coca-Cola').querySelector('input')).toBeNull();
    expect(texto()).toContain('Se repusieron 12 unidades de Coca-Cola');
  });

  it('muestra el message del backend si rechaza la reposición', async () => {
    await montarConProductos();

    boton(fila('Coca-Cola'), 'Reponer')?.click();
    await fixture.whenStable();
    const input = fila('Coca-Cola').querySelector('input') as HTMLInputElement;
    input.value = '5';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    boton(fila('Coca-Cola'), 'Confirmar')?.click();
    await fixture.whenStable();

    http.expectOne(`${URL}/1/ingreso`).flush(
      {
        timestamp: '2026-12-20T01:15:00Z',
        status: 404,
        error: 'Not Found',
        message: 'No existe el producto 1',
        path: '/api/stock/1/ingreso',
      },
      { status: 404, statusText: 'Not Found' },
    );
    await fixture.whenStable();

    expect(root().querySelector('[role="alert"]')?.textContent).toContain('No existe el producto 1');
    expect(fila('Coca-Cola').textContent).toContain('Sin stock');
  });
});
