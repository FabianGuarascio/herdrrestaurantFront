import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Producto } from '../../core/models/producto';
import { Heladera, ReposicionSolicitada } from './heladera';
import { textoAccesible } from './texto-accesible.testing';

const BEBIDAS: Producto[] = [
  { id: 1, nombre: 'Coca-Cola', categoria: 'BEBIDA', precio: 1500, stock: 0 },
  { id: 2, nombre: 'Agua mineral', categoria: 'BEBIDA', precio: 1200, stock: 2 },
  { id: 3, nombre: 'Cerveza artesanal', categoria: 'BEBIDA', precio: 2800, stock: 12 },
];

describe('Heladera', () => {
  let fixture: ComponentFixture<Heladera>;
  let abiertos: Producto[];
  let reposiciones: ReposicionSolicitada[];
  let cancelados: number;

  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function estante(nombre: string): HTMLLIElement {
    return Array.from(root().querySelectorAll('li')).find((li) =>
      li.textContent?.includes(nombre),
    ) as HTMLLIElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Heladera] }).compileComponents();
    fixture = TestBed.createComponent(Heladera);
    fixture.componentRef.setInput('grupoId', 'bebidas');
    fixture.componentRef.setInput('titulo', 'Bebidas');
    fixture.componentRef.setInput('productos', BEBIDAS);
    abiertos = [];
    reposiciones = [];
    cancelados = 0;
    fixture.componentInstance.abrirReponer.subscribe((p) => abiertos.push(p));
    fixture.componentInstance.reponer.subscribe((r) => reposiciones.push(r));
    fixture.componentInstance.cancelarReponer.subscribe(() => cancelados++);
    await fixture.whenStable();
  });

  it('es una región nombrada por su título', () => {
    const seccion = root().querySelector('section') as HTMLElement;
    const titulo = root().querySelector('h3') as HTMLHeadingElement;
    expect(titulo.textContent?.trim()).toBe('Bebidas');
    expect(seccion.getAttribute('aria-labelledby')).toBe(titulo.id);
    expect(titulo.id).toBe('grupo-bebidas');
  });

  it('pone un estante (item de lista) por producto, en el orden recibido', () => {
    const items = Array.from(root().querySelectorAll('ul > li'));
    expect(items.map((li) => li.querySelector('.estante__nombre')?.textContent?.trim())).toEqual([
      'Coca-Cola',
      'Agua mineral',
      'Cerveza artesanal',
    ]);
  });

  it('resume en texto cuántos productos hay sin stock y bajos', () => {
    expect(root().querySelector('.heladera__resumen')?.textContent?.trim()).toBe(
      '3 productos · 1 sin stock · 1 con stock bajo',
    );
  });

  it('omite del resumen los niveles que no tienen productos', async () => {
    fixture.componentRef.setInput('productos', [BEBIDAS[2]]);
    await fixture.whenStable();
    expect(root().querySelector('.heladera__resumen')?.textContent?.trim()).toBe('1 producto');
  });

  it('todo lo decorativo queda oculto y la información sigue en texto', () => {
    expect(root().querySelector('.heladera__manija')?.getAttribute('aria-hidden')).toBe('true');
    expect(root().querySelector('.heladera__patas')?.getAttribute('aria-hidden')).toBe('true');
    root()
      .querySelectorAll('svg')
      .forEach((svg) => expect(svg.getAttribute('aria-hidden')).toBe('true'));

    const texto = textoAccesible(root());
    expect(texto).toContain('Coca-Cola 0 unidades Sin stock');
    expect(texto).toContain('Agua mineral 2 unidades Stock bajo');
    expect(texto).toContain('Cerveza artesanal 12 unidades Disponible');
  });

  it('abre la reposición sólo en el producto indicado', async () => {
    (estante('Agua mineral').querySelector('button') as HTMLButtonElement).click();
    expect(abiertos.map((p) => p.id)).toEqual([2]);

    fixture.componentRef.setInput('reponiendoId', 2);
    await fixture.whenStable();
    expect(estante('Agua mineral').querySelector('input')).not.toBeNull();
    expect(estante('Coca-Cola').querySelector('input')).toBeNull();
  });

  it('reemite la reposición con el producto y la cantidad', async () => {
    fixture.componentRef.setInput('reponiendoId', 1);
    await fixture.whenStable();

    const input = estante('Coca-Cola').querySelector('input') as HTMLInputElement;
    input.value = '12';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const botones = Array.from(estante('Coca-Cola').querySelectorAll('button'));
    botones.find((b) => b.textContent?.includes('Confirmar'))?.click();
    botones.find((b) => b.textContent?.includes('Cancelar'))?.click();

    expect(reposiciones).toEqual([{ producto: BEBIDAS[0], cantidad: 12 }]);
    expect(cancelados).toBe(1);
  });

  it('marca la reposición en curso en el estante correspondiente', async () => {
    fixture.componentRef.setInput('reponiendoId', 1);
    fixture.componentRef.setInput('ingresandoId', 1);
    await fixture.whenStable();
    expect(estante('Coca-Cola').textContent).toContain('Reponiendo…');
  });
});
