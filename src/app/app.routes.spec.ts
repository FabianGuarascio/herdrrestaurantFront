import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { environment } from '../environments/environment';
import { Mesa } from './core/models/mesa';
import { routes } from './app.routes';

const MESAS = `${environment.apiBaseUrl}/api/mesas`;
const PRODUCTOS = `${environment.apiBaseUrl}/api/productos`;
const COMANDAS = `${environment.apiBaseUrl}/api/comandas`;

const MESA: Mesa = {
  id: 1,
  numero: 1,
  capacidad: 4,
  estado: 'OCUPADA',
  comensales: 2,
  comandaAbiertaId: 5,
};

describe('rutas de la app', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('redirige la raíz a la grilla de mesas y la carga', async () => {
    const harness = await RouterTestingHarness.create('/');
    http.expectOne(MESAS).flush([MESA]);
    await harness.fixture.whenStable();

    expect((harness.routeNativeElement as HTMLElement).textContent).toContain('Mesa 1');
  });

  it('abre el panel de la comanda con el id de la mesa de la URL', async () => {
    const harness = await RouterTestingHarness.create('/mesas/1/comanda');
    http.expectOne(MESAS).flush([MESA]);
    http.expectOne(PRODUCTOS).flush([]);
    await harness.fixture.whenStable();

    http.expectOne(`${COMANDAS}/5`).flush({
      id: 5,
      mesaId: 1,
      estado: 'ABIERTA',
      items: [],
      total: 0,
      creadaEn: '2026-12-19T21:30:00Z',
    });
    await harness.fixture.whenStable();

    const texto = (harness.routeNativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('Comanda de la mesa 1');
    expect(texto).toContain('Comanda #5');
  });
});
