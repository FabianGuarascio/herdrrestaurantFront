import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { environment } from '../../../environments/environment';
import { Mesa } from '../../core/models/mesa';
import { MesasPage } from './mesas-page';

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

describe('MesasPage', () => {
  let fixture: ComponentFixture<MesasPage>;
  let http: HttpTestingController;

  function texto(): string {
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  function tarjetas(): NodeListOf<Element> {
    return (fixture.nativeElement as HTMLElement).querySelectorAll('app-mesa-card');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MesasPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MesasPage);
  });

  afterEach(() => http.verify());

  it('muestra el indicador de carga mientras pide las mesas', async () => {
    await fixture.whenStable();
    expect(texto()).toContain('Cargando mesas');

    http.expectOne(BASE).flush([mesa()]);
    await fixture.whenStable();
    expect(texto()).not.toContain('Cargando mesas');
  });

  it('renderiza una tarjeta por mesa', async () => {
    await fixture.whenStable();
    http.expectOne(BASE).flush([mesa(), mesa({ id: 2, numero: 2, capacidad: 2 })]);
    await fixture.whenStable();

    expect(tarjetas().length).toBe(2);
    expect(texto()).toContain('Mesa 1');
    expect(texto()).toContain('Mesa 2');
  });

  it('muestra el error del backend con una acción para reintentar', async () => {
    await fixture.whenStable();
    http.expectOne(BASE).error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });
    await fixture.whenStable();

    const alerta = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alerta?.textContent).toContain('No se pudo contactar al servidor');

    const reintentar = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find((b) => b.textContent?.includes('Reintentar'));
    expect(reintentar).toBeDefined();

    reintentar?.click();
    await fixture.whenStable();
    http.expectOne(BASE).flush([mesa()]);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')).toBeNull();
    expect(tarjetas().length).toBe(1);
  });

  it('avisa cuando no hay mesas cargadas', async () => {
    await fixture.whenStable();
    http.expectOne(BASE).flush([]);
    await fixture.whenStable();

    expect(texto()).toContain('No hay mesas cargadas');
  });

  it('muestra el message de un 409 al liberar y recarga la grilla', async () => {
    await fixture.whenStable();
    http.expectOne(BASE).flush([mesa({ estado: 'OCUPADA', comensales: 2 })]);
    await fixture.whenStable();

    const liberar = (fixture.nativeElement as HTMLElement).querySelector(
      'button[aria-label="Liberar mesa 1"]',
    ) as HTMLButtonElement;
    liberar.click();
    await fixture.whenStable();

    http.expectOne(`${BASE}/1/liberar`).flush(
      {
        timestamp: '2026-12-19T21:30:00Z',
        status: 409,
        error: 'Conflict',
        message: 'La mesa 1 tiene una comanda abierta',
        path: '/api/mesas/1/liberar',
      },
      { status: 409, statusText: 'Conflict' },
    );
    await fixture.whenStable();

    expect(texto()).toContain('La mesa 1 tiene una comanda abierta');

    http.expectOne(BASE).flush([mesa({ estado: 'OCUPADA', comensales: 2, comandaAbiertaId: 7 })]);
    await fixture.whenStable();

    expect(texto()).toContain('La mesa 1 tiene una comanda abierta');
    expect(texto()).toContain('Tiene una comanda abierta');
  });

  it('ocupa la mesa con la cantidad que ingresó el mozo', async () => {
    await fixture.whenStable();
    http.expectOne(BASE).flush([mesa()]);
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    (root.querySelector('button[aria-label="Ocupar mesa 1"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    const input = root.querySelector('input[type="number"]') as HTMLInputElement;
    input.value = '2';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const confirmar = Array.from(root.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Confirmar'),
    );
    confirmar?.click();
    await fixture.whenStable();

    const req = http.expectOne(`${BASE}/1/ocupar`);
    expect(req.request.body).toEqual({ comensales: 2 });
    req.flush(mesa({ estado: 'OCUPADA', comensales: 2 }));
    await fixture.whenStable();

    expect(texto()).toContain('Ocupada');
  });
});
