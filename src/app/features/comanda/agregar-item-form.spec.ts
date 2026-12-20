import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Producto } from '../../core/models/producto';
import { AgregarItemForm, ItemAAgregar } from './agregar-item-form';

const PRODUCTOS: Producto[] = [
  { id: 1, nombre: 'Coca-Cola', categoria: 'BEBIDA', precio: 1500.0 },
  { id: 4, nombre: 'Milanesa con papas', categoria: 'COMIDA', precio: 8500.0 },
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

  it('muestra el estado de carga del menú', async () => {
    await montar({ cargandoProductos: true });
    expect(texto()).toContain('Cargando menú');
  });
});
