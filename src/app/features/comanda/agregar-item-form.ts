import { Component, computed, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Producto } from '../../core/models/producto';
import { MonedaPipe } from '../../shared/moneda-pipe';

export interface ItemAAgregar {
  productoId: number;
  cantidad: number;
}

/** Elige un producto del menu y una cantidad para sumarlos a la comanda. */
@Component({
  selector: 'app-agregar-item-form',
  imports: [ReactiveFormsModule, MonedaPipe],
  template: `
    <div class="agregar">
      <h3 class="agregar__titulo">Cargar productos</h3>

      @if (cargandoProductos()) {
        <p role="status" class="texto-suave">Cargando menú…</p>
      } @else if (productos().length === 0) {
        <p class="texto-suave">No hay productos disponibles.</p>
      } @else {
        <div class="agregar__campos">
          <div>
            <label for="producto">Producto</label>
            <select id="producto" [formControl]="form.controls.productoId">
              <option [ngValue]="null">Elegí un producto…</option>
              <optgroup label="Bebidas">
                @for (producto of bebidas(); track producto.id) {
                  <option [ngValue]="producto.id">
                    {{ producto.nombre }} — {{ producto.precio | moneda }}
                  </option>
                }
              </optgroup>
              <optgroup label="Comidas">
                @for (producto of comidas(); track producto.id) {
                  <option [ngValue]="producto.id">
                    {{ producto.nombre }} — {{ producto.precio | moneda }}
                  </option>
                }
              </optgroup>
            </select>
          </div>

          <div>
            <label for="cantidad">Cantidad</label>
            <input
              id="cantidad"
              type="number"
              inputmode="numeric"
              min="1"
              [formControl]="form.controls.cantidad"
              [attr.aria-invalid]="cantidadInvalida() ? 'true' : null"
              [attr.aria-describedby]="cantidadInvalida() ? 'cantidad-error' : null"
            />
          </div>

          <button
            type="button"
            class="boton-primario"
            [disabled]="form.invalid || enCurso() || deshabilitado()"
            (click)="emitir()"
          >
            {{ enCurso() ? 'Agregando…' : 'Agregar' }}
          </button>
        </div>

        @if (cantidadInvalida()) {
          <p class="error-campo" id="cantidad-error">La cantidad tiene que ser un entero de al menos 1.</p>
        }

        @if (deshabilitado()) {
          <p class="texto-suave">La comanda está cerrada: no se pueden agregar más productos.</p>
        }
      }
    </div>
  `,
  styleUrl: './agregar-item-form.scss',
})
export class AgregarItemForm {
  readonly productos = input<Producto[]>([]);
  readonly cargandoProductos = input(false);
  readonly enCurso = input(false);
  /** La comanda esta cerrada. */
  readonly deshabilitado = input(false);

  readonly agregar = output<ItemAAgregar>();

  readonly form = new FormGroup({
    productoId: new FormControl<number | null>(null, { validators: [Validators.required] }),
    cantidad: new FormControl<number>(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)],
    }),
  });

  protected readonly bebidas = computed(() =>
    this.productos().filter((producto) => producto.categoria === 'BEBIDA'),
  );
  protected readonly comidas = computed(() =>
    this.productos().filter((producto) => producto.categoria === 'COMIDA'),
  );

  protected cantidadInvalida(): boolean {
    const cantidad = this.form.controls.cantidad;
    return cantidad.invalid && (cantidad.dirty || cantidad.touched);
  }

  protected emitir(): void {
    const { productoId, cantidad } = this.form.getRawValue();
    if (this.form.invalid || productoId === null) {
      this.form.markAllAsTouched();
      return;
    }
    this.agregar.emit({ productoId, cantidad });
  }
}
