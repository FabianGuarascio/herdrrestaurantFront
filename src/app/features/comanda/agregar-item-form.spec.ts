import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Producto } from '../../core/models/producto';
import { AgregarItemForm, ItemAAgregar } from './agregar-item-form';

const PRODUCTOS: Producto[] = [
  { id: 1, nombre: 'Coca-Cola', categoria: 'BEBIDA', precio: 1500.0, stock: 24 },
  { id: 4, nombre: 'Milanesa con papas', categoria: 'COMIDA', precio: 8500.0, stock: 10 },
];

describe('AgregarItemForm', () => {
  let fixture: ComponentFixture<AgregarItemForm>;
  let emitidos: ItemAAgregar[];

  async function montar(inputs: Record<string, unknown> = {}): Promise<void> {
    fixture = TestBed.createComponent(AgregarItemForm);
    fixture.componentRef.setInput('productos', PRODUCTOS);
    for (const [clave, valor] of Object.entries(inputs)) {
      fixture.componentRef.setInput(clave, valor);
    }
    emitidos = [];
    fixture.componentInstance.agregar.subscribe((item) => emitidos.push(item));
    await fixture.whenStable();
  }

  function boton(): HTMLButtonElement {
    return (fixture.nativeElement as HTMLElement).querySelector(
      'button.boton-primario',
    ) as HTMLButtonElement;
  }

  function texto(): string {
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  async function elegirProducto(indice: number): Promise<void> {
    fixture.componentInstance.form.controls.productoId.setValue(PRODUCTOS[indice].id);
    await fixture.whenStable();
  }

  async function escribirCantidad(valor: string): Promise<void> {
    const input = (fixture.nativeElement as HTMLElement).querySelector(
      'input[type="number"]',
    ) as HTMLInputElement;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AgregarItemForm] }).compileComponents();
  });

  it('lista bebidas y comidas con su precio', async () => {
    await montar();
    expect(texto()).toContain('Coca-Cola');
    expect(texto()).toContain('Milanesa con papas');
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('optgroup').length).toBe(2);
  });

  it('no deja agregar sin elegir producto', async () => {
    await montar();
    expect(boton().disabled).toBe(true);
  });

  it('no deja agregar con cantidad menor a 1', async () => {
    await montar();
    await elegirProducto(0);
    await escribirCantidad('0');

    expect(boton().disabled).toBe(true);
    expect(texto()).toContain('entero de al menos 1');

    boton().click();
    await fixture.whenStable();
    expect(emitidos).toEqual([]);
  });

  it('emite el producto y la cantidad elegidos', async () => {
    await montar();
    await elegirProducto(1);
    await escribirCantidad('3');

    expect(boton().disabled).toBe(false);
    boton().click();
    await fixture.whenStable();

    expect(emitidos).toEqual([{ productoId: 4, cantidad: 3 }]);
  });

  it('se deshabilita cuando la comanda está cerrada', async () => {
    await montar({ deshabilitado: true });
    await elegirProducto(0);

    expect(boton().disabled).toBe(true);
    expect(texto()).toContain('comanda está cerrada');
  });

  it('se deshabilita mientras la acción está en curso', async () => {
    await montar({ enCurso: true });
    await elegirProducto(0);

    expect(boton().disabled).toBe(true);
    expect(texto()).toContain('Agregando');
  });

  it('muestra cuántas unidades quedan de cada producto', async () => {
    await montar();
    const opciones = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('option'));
    expect(opciones.find((o) => o.textContent?.includes('Coca-Cola'))?.textContent).toContain(
      'quedan 24',
    );
  });

  it('deshabilita un producto sin stock y explica el motivo en texto visible', async () => {
    await montar({
      productos: [{ ...PRODUCTOS[0], stock: 0 }, PRODUCTOS[1]],
    });
    const root = fixture.nativeElement as HTMLElement;
    const opciones = Array.from(root.querySelectorAll('option'));
    const coca = opciones.find((o) => o.textContent?.includes('Coca-Cola')) as HTMLOptionElement;
    const milanesa = opciones.find((o) => o.textContent?.includes('Milanesa')) as HTMLOptionElement;

    expect(coca.disabled).toBe(true);
    expect(coca.textContent).toContain('sin stock');
    expect(milanesa.disabled).toBe(false);

    const aviso = root.querySelector('#productos-sin-stock') as HTMLElement;
    expect(aviso.textContent).toContain('Sin stock, no se pueden pedir:');
    expect(aviso.textContent).toContain('Coca-Cola');
    expect(aviso.textContent).not.toContain('Milanesa');
    expect(root.querySelector('select')?.getAttribute('aria-describedby')).toBe('productos-sin-stock');
  });

  it('no muestra el aviso de sin stock si todos tienen stock', async () => {
    await montar();
    expect((fixture.nativeElement as HTMLElement).querySelector('#productos-sin-stock')).toBeNull();
  });

  it('no deja pedir más que el stock disponible', async () => {
    await montar({ productos: [{ ...PRODUCTOS[0], stock: 2 }, PRODUCTOS[1]] });
    await elegirProducto(0);
    await escribirCantidad('5');

    expect(boton().disabled).toBe(true);
    expect(texto()).toContain('Solo quedan 2 unidades de Coca-Cola');
    const input = (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toContain('cantidad-stock-error');

    boton().click();
    await fixture.whenStable();
    expect(emitidos).toEqual([]);
  });

  it('deja pedir exactamente el stock disponible', async () => {
    await montar({ productos: [{ ...PRODUCTOS[0], stock: 2 }, PRODUCTOS[1]] });
    await elegirProducto(0);
    await escribirCantidad('2');

    expect(boton().disabled).toBe(false);
    boton().click();
    await fixture.whenStable();
    expect(emitidos).toEqual([{ productoId: 1, cantidad: 2 }]);
  });

  it('revalida contra el stock cuando llega un menú actualizado', async () => {
    await montar();
    await elegirProducto(0);
    await escribirCantidad('5');
    expect(boton().disabled).toBe(false);

    fixture.componentRef.setInput('productos', [{ ...PRODUCTOS[0], stock: 3 }, PRODUCTOS[1]]);
    await fixture.whenStable();

    expect(boton().disabled).toBe(true);
    expect(texto()).toContain('Solo quedan 3 unidades de Coca-Cola');
  });

  it('muestra el estado de carga del menú', async () => {
    await montar({ cargandoProductos: true });
    expect(texto()).toContain('Cargando menú');
  });
});
