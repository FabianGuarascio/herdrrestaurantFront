import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Mesa } from '../../../core/models/mesa';
import { MesaPlano } from './mesa-plano';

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

describe('MesaPlano', () => {
  let fixture: ComponentFixture<MesaPlano>;

  async function montar(datos: Mesa, seleccionada = false): Promise<void> {
    fixture = TestBed.createComponent(MesaPlano);
    fixture.componentRef.setInput('mesa', datos);
    fixture.componentRef.setInput('seleccionada', seleccionada);
    await fixture.whenStable();
  }

  function raiz(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function botonMesa(): HTMLButtonElement {
    return raiz().querySelector('button.estacion__mesa') as HTMLButtonElement;
  }

  function sillas(): Element[] {
    return Array.from(raiz().querySelectorAll('.dibujo__silla'));
  }

  function sillasOcupadas(): Element[] {
    return Array.from(raiz().querySelectorAll('.dibujo__silla--ocupada'));
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MesaPlano] }).compileComponents();
  });

  describe('dibujo según la capacidad', () => {
    it('dibuja una silla por lugar', async () => {
      await montar(mesa({ capacidad: 2 }));
      expect(sillas().length).toBe(2);

      fixture.componentRef.setInput('mesa', mesa({ capacidad: 6 }));
      await fixture.whenStable();
      expect(sillas().length).toBe(6);
    });

    it('la mesa de 2 es redonda y la de 4 no', async () => {
      await montar(mesa({ capacidad: 2 }));
      const tablero2 = raiz().querySelector('.dibujo__tablero') as SVGRectElement;
      expect(tablero2.getAttribute('rx')).toBe(String(Number(tablero2.getAttribute('width')) / 2));

      fixture.componentRef.setInput('mesa', mesa({ capacidad: 4 }));
      await fixture.whenStable();
      const tablero4 = raiz().querySelector('.dibujo__tablero') as SVGRectElement;
      expect(tablero4.getAttribute('rx')).toBe('6');
    });

    it('marca como ocupadas tantas sillas como comensales', async () => {
      await montar(mesa({ capacidad: 6, estado: 'OCUPADA', comensales: 4 }));
      expect(sillasOcupadas().length).toBe(4);
    });

    it('una mesa libre no dibuja gente sentada', async () => {
      await montar(mesa({ capacidad: 4 }));
      expect(sillasOcupadas().length).toBe(0);
    });

    it('dibuja el ticket solo si hay comanda abierta', async () => {
      await montar(mesa({ estado: 'OCUPADA', comensales: 2 }));
      expect(raiz().querySelector('.dibujo__comanda')).toBeNull();

      fixture.componentRef.setInput(
        'mesa',
        mesa({ estado: 'OCUPADA', comensales: 2, comandaAbiertaId: 9 }),
      );
      await fixture.whenStable();
      expect(raiz().querySelector('.dibujo__comanda')).not.toBeNull();
    });
  });

  describe('accesibilidad', () => {
    it('oculta el SVG a los lectores de pantalla y no lo hace enfocable', async () => {
      await montar(mesa());
      const svg = raiz().querySelector('svg') as SVGSVGElement;
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
    });

    it('anuncia número, estado y capacidad de una mesa libre', async () => {
      await montar(mesa());
      expect(botonMesa().getAttribute('aria-label')).toBe('Mesa 3, libre, capacidad 4. Ocupar');
    });

    it('anuncia comensales y comanda abierta de una mesa ocupada', async () => {
      await montar(mesa({ estado: 'OCUPADA', comensales: 3, comandaAbiertaId: 5 }));
      expect(botonMesa().getAttribute('aria-label')).toBe(
        'Mesa 3, ocupada, 3 de 4 comensales, con comanda abierta. Ver comanda',
      );
    });

    it('muestra el estado como texto visible, no solo con color o forma', async () => {
      await montar(mesa({ estado: 'OCUPADA', comensales: 3, comandaAbiertaId: 5 }));
      const rotulo = botonMesa().textContent ?? '';
      expect(rotulo).toContain('Mesa 3');
      expect(rotulo).toContain('Ocupada');
      expect(rotulo).toContain('3 de 4 comensales');
      expect(rotulo).toContain('Comanda abierta');
    });

    it('una mesa libre muestra "Libre" y no habla de comensales', async () => {
      await montar(mesa());
      const rotulo = botonMesa().textContent ?? '';
      expect(rotulo).toContain('Libre');
      expect(rotulo).toContain('Capacidad 4');
      expect(rotulo).not.toContain('comensales');
    });

    it('el nombre accesible contiene el texto visible (label in name)', async () => {
      await montar(mesa({ estado: 'OCUPADA', comensales: 3, comandaAbiertaId: 5 }));
      const nombre = (botonMesa().getAttribute('aria-label') ?? '').toLowerCase();
      for (const visible of ['Mesa 3', 'Ocupada', '3 de 4 comensales', 'Comanda abierta']) {
        expect(nombre).toContain(visible.toLowerCase());
      }
    });

    it('marca la mesa seleccionada con aria-current', async () => {
      await montar(mesa(), true);
      expect(botonMesa().getAttribute('aria-current')).toBe('true');

      fixture.componentRef.setInput('seleccionada', false);
      await fixture.whenStable();
      expect(botonMesa().hasAttribute('aria-current')).toBe(false);
    });

    it('es un botón nativo, alcanzable con teclado', async () => {
      await montar(mesa());
      expect(botonMesa().tagName).toBe('BUTTON');
      expect(botonMesa().getAttribute('type')).toBe('button');
      expect(botonMesa().tabIndex).toBe(0);
    });
  });

  describe('click en la mesa', () => {
    it('en una mesa ocupada abre la comanda', async () => {
      await montar(mesa({ estado: 'OCUPADA', comensales: 2 }));
      let vista = false;
      fixture.componentInstance.verComanda.subscribe(() => (vista = true));

      botonMesa().click();
      await fixture.whenStable();
      expect(vista).toBe(true);
    });

    it('en una mesa libre abre el formulario de ocupar y le pasa el foco', async () => {
      await montar(mesa());
      expect(raiz().querySelector('input[type="number"]')).toBeNull();

      botonMesa().click();
      await fixture.whenStable();

      const input = raiz().querySelector('input[type="number"]') as HTMLInputElement;
      expect(input).not.toBeNull();
      expect(document.activeElement).toBe(input);
    });

    it('reemite la cantidad de comensales al confirmar', async () => {
      await montar(mesa());
      const emitidos: number[] = [];
      fixture.componentInstance.ocupar.subscribe((n) => emitidos.push(n));

      botonMesa().click();
      await fixture.whenStable();
      const input = raiz().querySelector('input[type="number"]') as HTMLInputElement;
      input.value = '2';
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();

      const confirmar = Array.from(raiz().querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Confirmar'),
      );
      confirmar?.click();
      await fixture.whenStable();

      expect(emitidos).toEqual([2]);
    });
  });

  it('mantiene las acciones de la mesa con nombres que incluyen el número', async () => {
    await montar(mesa({ estado: 'OCUPADA', comensales: 2, comandaAbiertaId: 5 }));
    const liberar = raiz().querySelector(
      'button[aria-label="Liberar mesa 3"]',
    ) as HTMLButtonElement;
    expect(liberar).not.toBeNull();
    expect(liberar.disabled).toBe(true);
    expect(raiz().querySelector('button[aria-label="Ver comanda de la mesa 3"]')).not.toBeNull();
    // En el plano no se repiten número y estado dentro de la tarjeta compacta.
    expect(raiz().querySelector('.mesa__header')).toBeNull();
  });
});
