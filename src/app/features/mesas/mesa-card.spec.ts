import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mesa } from '../../core/models/mesa';
import { MesaCard } from './mesa-card';

function mesa(parcial: Partial<Mesa> = {}): Mesa {
  return {
    id: 1,
    numero: 3,
    capacidad: 4,
    estado: 'LIBRE',
    comensales: 0,
    comandaAbiertaId: null,
    ...parcial,
  };
}

describe('MesaCard', () => {
  let fixture: ComponentFixture<MesaCard>;

  async function montar(datos: Mesa): Promise<void> {
    fixture = TestBed.createComponent(MesaCard);
    fixture.componentRef.setInput('mesa', datos);
    await fixture.whenStable();
  }

  function texto(): string {
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  function boton(aria: string): HTMLButtonElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector(`button[aria-label="${aria}"]`);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MesaCard] }).compileComponents();
  });

  it('muestra el estado libre como texto, no solo con color', async () => {
    await montar(mesa());
    expect(texto()).toContain('Libre');
    expect(texto()).toContain('Mesa 3');
  });

  it('muestra el estado ocupada y la cantidad de comensales', async () => {
    await montar(mesa({ estado: 'OCUPADA', comensales: 2 }));
    expect(texto()).toContain('Ocupada');
    expect(texto()).toContain('Comensales');
    expect(texto()).toContain('2');
  });

  it('no muestra comensales cuando la mesa está libre', async () => {
    await montar(mesa());
    expect(texto()).not.toContain('Comensales');
  });

  it('nombra las acciones con el número de mesa', async () => {
    await montar(mesa({ estado: 'OCUPADA', comensales: 2 }));
    expect(boton('Ver comanda de la mesa 3')).not.toBeNull();
    expect(boton('Liberar mesa 3')).not.toBeNull();
  });

  it('deshabilita liberar cuando la mesa tiene comanda abierta', async () => {
    await montar(mesa({ estado: 'OCUPADA', comensales: 2, comandaAbiertaId: 5 }));

    const liberar = boton('Liberar mesa 3');
    expect(liberar?.disabled).toBe(true);
    expect(texto()).toContain('Tiene una comanda abierta');
    expect(liberar?.getAttribute('aria-describedby')).toBe('mesa-3-nota');
  });

  it('permite liberar cuando no hay comanda abierta', async () => {
    await montar(mesa({ estado: 'OCUPADA', comensales: 2 }));
    const liberar = boton('Liberar mesa 3');
    expect(liberar?.disabled).toBe(false);

    let liberada = false;
    fixture.componentInstance.liberar.subscribe(() => (liberada = true));
    liberar?.click();
    await fixture.whenStable();
    expect(liberada).toBe(true);
  });

  it('emite la cantidad de comensales al ocupar', async () => {
    await montar(mesa());
    const emitidos: number[] = [];
    fixture.componentInstance.ocupar.subscribe((n) => emitidos.push(n));

    (boton('Ocupar mesa 3') as HTMLButtonElement).click();
    await fixture.whenStable();

    const input = (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;
    input.value = '3';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const confirmar = (fixture.nativeElement as HTMLElement).querySelectorAll('.boton-primario');
    (confirmar[confirmar.length - 1] as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(emitidos).toEqual([3]);
  });
});
