import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OcuparMesaForm } from './ocupar-mesa-form';

describe('OcuparMesaForm', () => {
  let fixture: ComponentFixture<OcuparMesaForm>;

  async function montar(capacidad: number): Promise<void> {
    fixture = TestBed.createComponent(OcuparMesaForm);
    fixture.componentRef.setInput('capacidad', capacidad);
    fixture.componentRef.setInput('mesaNumero', 3);
    await fixture.whenStable();
  }

  async function escribir(valor: string): Promise<void> {
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  function botonConfirmar(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('.boton-primario') as HTMLButtonElement;
  }

  function texto(): string {
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [OcuparMesaForm] }).compileComponents();
  });

  it('avisa cuando la cantidad supera la capacidad y no emite', async () => {
    await montar(4);
    const emitidos: number[] = [];
    fixture.componentInstance.confirmar.subscribe((n) => emitidos.push(n));

    await escribir('6');

    expect(texto()).toContain('capacidad para 4 comensales');
    expect(botonConfirmar().disabled).toBe(true);

    botonConfirmar().click();
    await fixture.whenStable();
    expect(emitidos).toEqual([]);
  });

  it('no emite con una cantidad menor a 1', async () => {
    await montar(4);
    const emitidos: number[] = [];
    fixture.componentInstance.confirmar.subscribe((n) => emitidos.push(n));

    await escribir('0');

    expect(botonConfirmar().disabled).toBe(true);
    expect(texto()).toContain('al menos 1');
    expect(emitidos).toEqual([]);
  });

  it('emite la cantidad cuando es válida', async () => {
    await montar(4);
    const emitidos: number[] = [];
    fixture.componentInstance.confirmar.subscribe((n) => emitidos.push(n));

    await escribir('4');

    expect(botonConfirmar().disabled).toBe(false);
    botonConfirmar().click();
    await fixture.whenStable();

    expect(emitidos).toEqual([4]);
  });

  it('arranca deshabilitado porque el campo está vacío', async () => {
    await montar(2);
    expect(botonConfirmar().disabled).toBe(true);
  });

  it('muestra la capacidad de la mesa en la etiqueta', async () => {
    await montar(6);
    expect(texto()).toContain('hasta 6');
  });
});
