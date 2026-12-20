import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Producto } from '../../core/models/producto';
import { EstanteProducto } from './estante-producto';
import { textoAccesible } from './texto-accesible.testing';
import { LUGARES_POR_ESTANTE } from './unidades-heladera';

const COCA: Producto = { id: 1, nombre: 'Coca-Cola', categoria: 'BEBIDA', precio: 1500, stock: 24 };
const ENSALADA: Producto = {
  id: 6,
  nombre: 'Ensalada César',
  categoria: 'COMIDA',
  precio: 6200,
  stock: 3,
};

/** El componente se monta sobre un `<li>`, como en la heladera real. */
@Component({
  imports: [EstanteProducto],
  template: `
    <ul>
      <li
        app-estante-producto
        [producto]="producto()"
        [reponiendo]="reponiendo()"
        [enCurso]="enCurso()"
        (abrir)="abiertos = abiertos + 1"
        (confirmar)="confirmados.push($event)"
        (cancelar)="cancelados = cancelados + 1"
      ></li>
    </ul>
    <button type="button" id="otro">Otro</button>
  `,
})
class Anfitrion {
  readonly producto = signal<Producto>(COCA);
  readonly reponiendo = signal(false);
  readonly enCurso = signal(false);
  abiertos = 0;
  cancelados = 0;
  confirmados: number[] = [];
}

describe('EstanteProducto', () => {
  let fixture: ComponentFixture<Anfitrion>;
  let anfitrion: Anfitrion;

  function estante(): HTMLLIElement {
    return (fixture.nativeElement as HTMLElement).querySelector('li') as HTMLLIElement;
  }

  function llenas(): number {
    return estante().querySelectorAll('.unidad--llena').length;
  }

  function botonReponer(): HTMLButtonElement | null {
    return estante().querySelector('button.estante__accion');
  }

  async function con(producto: Producto): Promise<void> {
    anfitrion.producto.set(producto);
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Anfitrion] }).compileComponents();
    fixture = TestBed.createComponent(Anfitrion);
    anfitrion = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('se monta como item de lista', () => {
    expect(estante().parentElement?.tagName).toBe('UL');
    expect(estante().classList).toContain('producto');
  });

  describe('dibujo', () => {
    it('dibuja una unidad por cada unidad en stock y deja vacios los demás lugares', async () => {
      await con({ ...COCA, stock: 5 });
      expect(llenas()).toBe(5);
      expect(estante().querySelectorAll('.unidad--vacia').length).toBe(LUGARES_POR_ESTANTE - 5);
      expect(estante().querySelector('.estante__excedente')).toBeNull();
    });

    it('topea el dibujo e indica el excedente', async () => {
      await con(COCA);
      expect(llenas()).toBe(LUGARES_POR_ESTANTE);
      expect(estante().querySelector('.estante__excedente')?.textContent?.trim()).toBe('+12');
    });

    it('dibuja botellas para bebidas y viandas para comidas', async () => {
      expect(estante().querySelector('svg')?.getAttribute('data-forma')).toBe('botella');
      await con(ENSALADA);
      expect(estante().querySelector('svg')?.getAttribute('data-forma')).toBe('vianda');
    });

    it('con stock 0 deja el estante vacío', async () => {
      await con({ ...COCA, stock: 0 });
      expect(llenas()).toBe(0);
      expect(estante().classList).toContain('producto--sin-stock');
      expect(estante().dataset['nivel']).toBe('SIN_STOCK');
    });

    it('marca el estante bajo con stock <= 3', async () => {
      await con(ENSALADA);
      expect(estante().classList).toContain('producto--bajo');
      expect(estante().dataset['nivel']).toBe('BAJO');
      await con({ ...ENSALADA, stock: 4 });
      expect(estante().classList).not.toContain('producto--bajo');
      expect(estante().dataset['nivel']).toBe('DISPONIBLE');
    });
  });

  describe('accesibilidad', () => {
    it('oculta el dibujo y el "+N" al lector de pantalla', async () => {
      await con(COCA);
      const svg = estante().querySelector('svg') as SVGElement;
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(estante().querySelector('.estante__excedente')?.getAttribute('aria-hidden')).toBe(
        'true',
      );
    });

    it('expone en texto la cantidad exacta y el nivel, sin depender del dibujo', async () => {
      await con(COCA);
      let texto = textoAccesible(estante());
      expect(texto).toContain('Coca-Cola');
      expect(texto).toContain('24 unidades');
      expect(texto).toContain('Disponible');
      expect(texto).not.toContain('+12');

      await con(ENSALADA);
      texto = textoAccesible(estante());
      expect(texto).toContain('3 unidades');
      expect(texto).toContain('Stock bajo');

      await con({ ...COCA, stock: 1 });
      expect(textoAccesible(estante())).toContain('1 unidad');
      expect(textoAccesible(estante())).not.toContain('1 unidades');

      await con({ ...COCA, stock: 0 });
      texto = textoAccesible(estante());
      expect(texto).toContain('0 unidades');
      expect(texto).toContain('Sin stock');
    });

    it('el botón de reponer nombra al producto', () => {
      expect(botonReponer()?.getAttribute('aria-label')).toBe('Reponer Coca-Cola');
    });
  });

  describe('reposición', () => {
    it('emite abrir al tocar Reponer', () => {
      botonReponer()?.click();
      expect(anfitrion.abiertos).toBe(1);
    });

    it('muestra el formulario y reemite confirmar y cancelar', async () => {
      anfitrion.reponiendo.set(true);
      await fixture.whenStable();

      expect(botonReponer()).toBeNull();
      const input = estante().querySelector('input') as HTMLInputElement;
      expect(document.activeElement).toBe(input);
      input.value = '6';
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();

      const botones = Array.from(estante().querySelectorAll('button'));
      botones.find((b) => b.textContent?.includes('Confirmar'))?.click();
      botones.find((b) => b.textContent?.includes('Cancelar'))?.click();
      expect(anfitrion.confirmados).toEqual([6]);
      expect(anfitrion.cancelados).toBe(1);
    });

    it('al cerrar el formulario devuelve el foco a Reponer', async () => {
      anfitrion.reponiendo.set(true);
      await fixture.whenStable();
      expect(document.activeElement?.tagName).toBe('INPUT');

      anfitrion.reponiendo.set(false);
      await fixture.whenStable();
      expect(document.activeElement).toBe(botonReponer());
    });

    it('no roba el foco si el usuario ya está en otro control', async () => {
      anfitrion.reponiendo.set(true);
      await fixture.whenStable();
      const otro = (fixture.nativeElement as HTMLElement).querySelector('#otro') as HTMLElement;
      otro.focus();

      anfitrion.reponiendo.set(false);
      await fixture.whenStable();
      expect(document.activeElement).toBe(otro);
    });
  });
});
