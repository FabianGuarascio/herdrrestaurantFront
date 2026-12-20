import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mesa } from '../../../core/models/mesa';
import { OcuparDesdePlano, PlanoSalon } from './plano-salon';

function mesa(parcial: Partial<Mesa> = {}): Mesa {
  return {
    id: 1,
    numero: 1,
    capacidad: 2,
    estado: 'LIBRE',
    comensales: 0,
    comandaAbiertaId: null,
    ...parcial,
  };
}

const SALON: Mesa[] = [
  mesa(),
  mesa({ id: 3, numero: 3, capacidad: 4, estado: 'OCUPADA', comensales: 3, comandaAbiertaId: 8 }),
  mesa({ id: 5, numero: 5, capacidad: 6 }),
];

describe('PlanoSalon', () => {
  let fixture: ComponentFixture<PlanoSalon>;

  function raiz(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PlanoSalon] }).compileComponents();
    fixture = TestBed.createComponent(PlanoSalon);
    fixture.componentRef.setInput('mesas', SALON);
    await fixture.whenStable();
  });

  it('dibuja una mesa por cada mesa recibida, dentro de una lista con nombre', () => {
    const lista = raiz().querySelector('ul[aria-label="Plano del salón"]');
    expect(lista).not.toBeNull();
    expect(lista?.querySelectorAll(':scope > li').length).toBe(3);
    expect(raiz().querySelectorAll('app-mesa-plano').length).toBe(3);
  });

  it('cada mesa se distingue por forma según su capacidad', () => {
    const sillasPorMesa = Array.from(raiz().querySelectorAll('app-mesa-plano')).map(
      (m) => m.querySelectorAll('.dibujo__silla').length,
    );
    expect(sillasPorMesa).toEqual([2, 4, 6]);
  });

  it('cada mesa se anuncia con su número y su estado', () => {
    const nombres = Array.from(raiz().querySelectorAll('button.estacion__mesa')).map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(nombres).toEqual([
      'Mesa 1, libre, capacidad 2. Ocupar',
      'Mesa 3, ocupada, 3 de 4 comensales, con comanda abierta. Ver comanda',
      'Mesa 5, libre, capacidad 6. Ocupar',
    ]);
  });

  it('las decoraciones del plano no llegan a los lectores de pantalla', () => {
    expect(raiz().querySelector('.plano__barra')?.getAttribute('aria-hidden')).toBe('true');
    expect(raiz().querySelector('.plano__entrada')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('incluye una leyenda en texto para los símbolos del dibujo', () => {
    const leyenda =
      raiz().querySelector('ul[aria-label="Referencias del plano"]')?.textContent ?? '';
    for (const ref of [
      'Mesa libre',
      'Mesa ocupada',
      'Comensal sentado',
      'Lugar vacío',
      'Comanda abierta',
    ]) {
      expect(leyenda).toContain(ref);
    }
  });

  it('marca solo la mesa seleccionada', async () => {
    fixture.componentRef.setInput('seleccionadaId', 3);
    await fixture.whenStable();
    const actuales = raiz().querySelectorAll('button[aria-current="true"]');
    expect(actuales.length).toBe(1);
    expect(actuales[0].getAttribute('aria-label')).toContain('Mesa 3');
  });

  it('reemite ver comanda con la mesa clickeada', async () => {
    const vistas: Mesa[] = [];
    fixture.componentInstance.verComanda.subscribe((m) => vistas.push(m));

    (raiz().querySelectorAll('button.estacion__mesa')[1] as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(vistas.map((m) => m.id)).toEqual([3]);
  });

  it('reemite liberar y ocupar con la mesa correspondiente', async () => {
    const liberadas: Mesa[] = [];
    const ocupadas: OcuparDesdePlano[] = [];
    fixture.componentInstance.liberar.subscribe((m) => liberadas.push(m));
    fixture.componentInstance.ocupar.subscribe((o) => ocupadas.push(o));

    fixture.componentRef.setInput('mesas', [mesa({ estado: 'OCUPADA', comensales: 1 }), SALON[2]]);
    await fixture.whenStable();
    (raiz().querySelector('button[aria-label="Liberar mesa 1"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(liberadas.map((m) => m.id)).toEqual([1]);

    (raiz().querySelector('button[aria-label="Ocupar mesa 5"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    const input = raiz().querySelector('input[type="number"]') as HTMLInputElement;
    input.value = '5';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    Array.from(raiz().querySelectorAll('button'))
      .find((b) => b.textContent?.includes('Confirmar'))
      ?.click();
    await fixture.whenStable();

    expect(ocupadas).toEqual([{ mesa: SALON[2], comensales: 5 }]);
  });
});
