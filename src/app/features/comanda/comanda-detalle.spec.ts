import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Comanda } from '../../core/models/comanda';
import { ComandaDetalle } from './comanda-detalle';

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
      {
        id: 11,
        productoId: 4,
        nombreProducto: 'Milanesa con papas',
        precioUnitario: 8500.0,
        cantidad: 1,
        subtotal: 8500.0,
      },
    ],
    total: 11500.0,
    creadaEn: '2026-12-19T21:30:00Z',
    ...parcial,
  };
}

describe('ComandaDetalle', () => {
  let fixture: ComponentFixture<ComandaDetalle>;

  function texto(): string {
    return ((fixture.nativeElement as HTMLElement).textContent ?? '').replace(/\u00a0/g, ' ');
  }

  async function montar(inputs: Record<string, unknown>): Promise<void> {
    fixture = TestBed.createComponent(ComandaDetalle);
    for (const [clave, valor] of Object.entries(inputs)) {
      fixture.componentRef.setInput(clave, valor);
    }
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ComandaDetalle] }).compileComponents();
  });

  it('muestra una fila por item con su subtotal', async () => {
    await montar({ comanda: comanda() });

    const filas = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(filas.length).toBe(2);
    expect(texto()).toContain('Coca-Cola');
    expect(texto()).toContain('Milanesa con papas');
    expect(texto()).toContain('3.000,00');
    expect(texto()).toContain('8.500,00');
  });

  it('muestra el total que devolvió el backend sin recalcularlo', async () => {
    // El total no coincide con la suma de los subtotales a propósito: manda el backend.
    await montar({ comanda: comanda({ total: 9999.0 }) });

    const total = (fixture.nativeElement as HTMLElement).querySelector('tfoot td');
    expect(total?.textContent?.replace(/\u00a0/g, ' ')).toContain('9.999,00');
    expect(texto()).not.toContain('11.500,00');
  });

  it('avisa cuando la mesa no tiene comanda', async () => {
    await montar({ comanda: null });
    expect(texto()).toContain('todavía no tiene comanda');
  });

  it('muestra el estado de carga', async () => {
    await montar({ comanda: null, cargando: true });
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="status"]')).not.toBeNull();
    expect(texto()).toContain('Cargando comanda');
  });

  it('marca la comanda cerrada', async () => {
    await montar({ comanda: comanda({ estado: 'CERRADA' }) });
    expect(texto()).toContain('Cerrada');
  });

  it('avisa cuando la comanda no tiene items', async () => {
    await montar({ comanda: comanda({ items: [], total: 0 }) });
    expect(texto()).toContain('todavía no tiene items');
  });
});
