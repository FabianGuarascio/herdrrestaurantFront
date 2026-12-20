import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { environment } from '../../../environments/environment';
import { Comanda } from '../../core/models/comanda';
import { Mesa } from '../../core/models/mesa';
import { Producto } from '../../core/models/producto';
import { ComandaPage } from './comanda-page';

const MESAS = `${environment.apiBaseUrl}/api/mesas`;
const PRODUCTOS_URL = `${environment.apiBaseUrl}/api/productos`;
const COMANDAS = `${environment.apiBaseUrl}/api/comandas`;

const PRODUCTOS: Producto[] = [
  { id: 1, nombre: 'Coca-Cola', categoria: 'BEBIDA', precio: 1500.0, stock: 24 },
  { id: 4, nombre: 'Milanesa con papas', categoria: 'COMIDA', precio: 8500.0, stock: 10 },
];

function mesa(parcial: Partial<Mesa> = {}): Mesa {
  return {
    id: 1,
    numero: 1,
    capacidad: 4,
    estado: 'OCUPADA',
    comensales: 2,
    comandaAbiertaId: null,
    ...parcial,
  };
}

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

describe('ComandaPage', () => {
  let fixture: ComponentFixture<ComandaPage>;
  let http: HttpTestingController;

  function texto(): string {
    return ((fixture.nativeElement as HTMLElement).textContent ?? '').replace(/\u00a0/g, ' ');
  }

  function botonPorTexto(parte: string): HTMLButtonElement | undefined {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button')).find((b) =>
      b.textContent?.includes(parte),
    );
  }

  /** Monta el panel para una mesa y resuelve las dos cargas iniciales. */
  async function montar(datosMesa: Mesa): Promise<void> {
    fixture = TestBed.createComponent(ComandaPage);
    fixture.componentRef.setInput('mesaId', String(datosMesa.id));
    await fixture.whenStable();

    http.expectOne(MESAS).flush([datosMesa]);
    http.expectOne(PRODUCTOS_URL).flush(PRODUCTOS);
    await fixture.whenStable();
  }

  async function elegirYAgregar(productoId: number, cantidad: string): Promise<void> {
    const root = fixture.nativeElement as HTMLElement;
    const select = root.querySelector('select') as HTMLSelectElement;
    const opcion = Array.from(select.options).find((o) =>
      o.textContent?.includes(productoId === 1 ? 'Coca-Cola' : 'Milanesa'),
    );
    select.value = opcion?.value ?? '';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    const input = root.querySelector('input[type="number"]') as HTMLInputElement;
    input.value = cantidad;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    botonPorTexto('Agregar')?.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComandaPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('pide la comanda abierta de la mesa', async () => {
    await montar(mesa({ comandaAbiertaId: 5 }));

    const req = http.expectOne(`${COMANDAS}/5`);
    expect(req.request.method).toBe('GET');
    req.flush(comanda());
    await fixture.whenStable();

    expect(texto()).toContain('Comanda de la mesa 1');
    expect(texto()).toContain('Coca-Cola');
    expect(texto()).toContain('3.000,00');
  });

  it('no pide ninguna comanda cuando la mesa no tiene una abierta', async () => {
    await montar(mesa());

    http.expectNone((req) => req.url.startsWith(COMANDAS));
    expect(texto()).toContain('todavía no tiene comanda');
  });

  it('crea la comanda con el primer producto', async () => {
    await montar(mesa());
    await elegirYAgregar(4, '2');

    const req = http.expectOne(COMANDAS);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ mesaId: 1, items: [{ productoId: 4, cantidad: 2 }] });

    req.flush(comanda(), { status: 201, statusText: 'Created' });
    await fixture.whenStable();

    // Tras crear la comanda se refresca el estado de las mesas y el stock del menú.
    http.expectOne(MESAS).flush([mesa({ comandaAbiertaId: 5 })]);
    http.expectOne(PRODUCTOS_URL).flush(PRODUCTOS);
    await fixture.whenStable();

    expect(texto()).toContain('Comanda #5');
  });

  it('agrega un item a la comanda que ya está abierta', async () => {
    await montar(mesa({ comandaAbiertaId: 5 }));
    http.expectOne(`${COMANDAS}/5`).flush(comanda());
    await fixture.whenStable();

    await elegirYAgregar(1, '1');

    const req = http.expectOne(`${COMANDAS}/5/items`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ productoId: 1, cantidad: 1 });

    req.flush(comanda({ total: 4500.0 }));
    await fixture.whenStable();
    http.expectOne(PRODUCTOS_URL).flush(PRODUCTOS);
    await fixture.whenStable();

    expect(texto()).toContain('4.500,00');
  });

  it('muestra el message del backend ante un 409 al agregar', async () => {
    await montar(mesa({ comandaAbiertaId: 5 }));
    http.expectOne(`${COMANDAS}/5`).flush(comanda());
    await fixture.whenStable();

    await elegirYAgregar(1, '1');
    http.expectOne(`${COMANDAS}/5/items`).flush(
      {
        timestamp: '2026-12-19T21:30:00Z',
        status: 409,
        error: 'Conflict',
        message: 'La comanda 5 está cerrada',
        path: '/api/comandas/5/items',
      },
      { status: 409, statusText: 'Conflict' },
    );
    await fixture.whenStable();
    http.expectOne(PRODUCTOS_URL).flush(PRODUCTOS);
    await fixture.whenStable();

    const alerta = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alerta?.textContent).toContain('La comanda 5 está cerrada');
    expect(texto()).toContain('3.000,00');
  });

  it('cierra la comanda y refresca las mesas', async () => {
    await montar(mesa({ comandaAbiertaId: 5 }));
    http.expectOne(`${COMANDAS}/5`).flush(comanda());
    await fixture.whenStable();

    botonPorTexto('Cerrar comanda')?.click();
    await fixture.whenStable();

    const req = http.expectOne(`${COMANDAS}/5/cerrar`);
    expect(req.request.method).toBe('POST');
    req.flush(comanda({ estado: 'CERRADA' }));
    await fixture.whenStable();

    http.expectOne(MESAS).flush([mesa({ comandaAbiertaId: null })]);
    await fixture.whenStable();

    expect(texto()).toContain('Comanda cerrada');
    expect(botonPorTexto('Cerrar comanda')).toBeUndefined();
    expect((fixture.nativeElement as HTMLElement).querySelector('app-agregar-item-form')).toBeNull();
  });

  it('muestra el error del menú con una acción para reintentar', async () => {
    fixture = TestBed.createComponent(ComandaPage);
    fixture.componentRef.setInput('mesaId', '1');
    await fixture.whenStable();

    http.expectOne(MESAS).flush([mesa()]);
    http.expectOne(PRODUCTOS_URL).error(new ProgressEvent('error'), {
      status: 0,
      statusText: 'Unknown Error',
    });
    await fixture.whenStable();

    expect(texto()).toContain('No se pudo contactar al servidor');

    botonPorTexto('Reintentar menú')?.click();
    await fixture.whenStable();
    http.expectOne(PRODUCTOS_URL).flush(PRODUCTOS);
    await fixture.whenStable();

    expect(texto()).toContain('Coca-Cola');
  });

  it('muestra tal cual el 409 de stock insuficiente y refresca el stock', async () => {
    await montar(mesa({ comandaAbiertaId: 5 }));
    http.expectOne(`${COMANDAS}/5`).flush(comanda());
    await fixture.whenStable();

    await elegirYAgregar(1, '5');
    http.expectOne(`${COMANDAS}/5/items`).flush(
      {
        timestamp: '2026-12-20T01:15:00Z',
        status: 409,
        error: 'Conflict',
        message: 'Stock insuficiente de Coca-Cola: quedan 2, pediste 5',
        path: '/api/comandas/5/items',
      },
      { status: 409, statusText: 'Conflict' },
    );
    await fixture.whenStable();

    const alerta = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alerta?.textContent?.trim()).toContain(
      'Stock insuficiente de Coca-Cola: quedan 2, pediste 5',
    );
    expect(texto()).toContain('3.000,00');

    // Otro mozo consumió stock: el menú se vuelve a pedir y muestra el stock real.
    http.expectOne(PRODUCTOS_URL).flush([{ ...PRODUCTOS[0], stock: 2 }, PRODUCTOS[1]]);
    await fixture.whenStable();
    expect(texto()).toContain('quedan 2');
  });

  it('muestra deshabilitado y con motivo en texto un producto sin stock', async () => {
    fixture = TestBed.createComponent(ComandaPage);
    fixture.componentRef.setInput('mesaId', '1');
    await fixture.whenStable();
    http.expectOne(MESAS).flush([mesa()]);
    http.expectOne(PRODUCTOS_URL).flush([{ ...PRODUCTOS[0], stock: 0 }, PRODUCTOS[1]]);
    await fixture.whenStable();

    const opcion = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('option'),
    ).find((o) => o.textContent?.includes('Coca-Cola')) as HTMLOptionElement;
    expect(opcion.disabled).toBe(true);
    expect(opcion.textContent).toContain('sin stock');
    expect(texto()).toContain('Sin stock, no se pueden pedir: Coca-Cola');
  });

  it('avisa cuando la mesa de la ruta no existe', async () => {
    fixture = TestBed.createComponent(ComandaPage);
    fixture.componentRef.setInput('mesaId', '99');
    await fixture.whenStable();

    http.expectOne(MESAS).flush([mesa()]);
    http.expectOne(PRODUCTOS_URL).flush(PRODUCTOS);
    await fixture.whenStable();

    expect(texto()).toContain('No se encontró la mesa 99');
  });
});
