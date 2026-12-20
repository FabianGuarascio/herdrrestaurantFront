import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReponerStockForm } from './reponer-stock-form';

describe('ReponerStockForm', () => {
  let fixture: ComponentFixture<ReponerStockForm>;
  let confirmados: number[];
  let cancelados: number;

  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function botonConfirmar(): HTMLButtonElement {
    return root().querySelector('button.boton-primario') as HTMLButtonElement;
  }

  async function escribir(valor: string): Promise<void> {
    const input = root().querySelector('input') as HTMLInputElement;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ReponerStockForm] }).compileComponents();
    fixture = TestBed.createComponent(ReponerStockForm);
    fixture.componentRef.setInput('productoId', 1);
    fixture.componentRef.setInput('nombreProducto', 'Coca-Cola');
    confirmados = [];
    cancelados = 0;
    fixture.componentInstance.confirmar.subscribe((c) => confirmados.push(c));
    fixture.componentInstance.cancelar.subscribe(() => cancelados++);
    await fixture.whenStable();
  });

  it('asocia el campo con una etiqueta que nombra al producto', () => {
    const label = root().querySelector('label') as HTMLLabelElement;
    expect(label.textContent).toContain('Coca-Cola');
    expect(label.htmlFor).toBe((root().querySelector('input') as HTMLInputElement).id);
  });

  it('no deja confirmar con cantidad menor a 1', async () => {
    await escribir('0');
    expect(botonConfirmar().disabled).toBe(true);
    expect(root().textContent).toContain('entero de al menos 1');
    expect(confirmados).toEqual([]);
  });

  it('emite la cantidad al confirmar', async () => {
    await escribir('12');
    expect(botonConfirmar().disabled).toBe(false);
    botonConfirmar().click();
    expect(confirmados).toEqual([12]);
  });

  it('emite cancelar', () => {
    const cancelar = Array.from(root().querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Cancelar'),
    );
    cancelar?.click();
    expect(cancelados).toBe(1);
  });
});
