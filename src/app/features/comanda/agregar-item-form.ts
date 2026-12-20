import { Component, computed, effect, input, output } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';

import { Producto } from '../../core/models/producto';
import { MonedaPipe } from '../../shared/moneda-pipe';

export interface ItemAAgregar {
  productoId: number;
  cantidad: number;
}

interface StockInsuficiente {
  nombre: string;
  disponible: number;
}

/**
 * Elige un producto del menu y una cantidad para sumarlos a la comanda.
 *
 * Los productos sin stock se muestran deshabilitados (con el motivo en texto) y la cantidad
 * se valida contra el stock antes de salir al backend. El backend igual puede responder 409
 * si otro mozo consumio el stock mientras tanto: eso lo muestra la pagina.
 */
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
            <select
              id="producto"
              [formControl]="form.controls.productoId"
              [attr.aria-describedby]="sinStock().length > 0 ? 'productos-sin-stock' : null"
            >
              <option [ngValue]="null">Elegí un producto…</option>
              <optgroup label="Bebidas">
                @for (producto of bebidas(); track producto.id) {
                  <option [ngValue]="producto.id" [disabled]="producto.stock === 0">
                    {{ producto.nombre }} — {{ producto.precio | moneda }} · {{ textoStock(producto) }}
                  </option>
                }
              </optgroup>
              <optgroup label="Comidas">
                @for (producto of comidas(); track producto.id) {
                  <option [ngValue]="producto.id" [disabled]="producto.stock === 0">
                    {{ producto.nombre }} — {{ producto.precio | moneda }} · {{ textoStock(producto) }}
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
              [attr.aria-invalid]="cantidadInvalida() || stockInsuficiente() ? 'true' : null"
              [attr.aria-describedby]="descripcionCantidad()"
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

        @if (stockInsuficiente(); as faltante) {
          <p class="error-campo" id="cantidad-stock-error">
            @if (faltante.disponible === 0) {
              {{ faltante.nombre }} no tiene stock.
            } @else {
              Solo {{ faltante.disponible === 1 ? 'queda 1 unidad' : 'quedan ' + faltante.disponible + ' unidades' }}
              de {{ faltante.nombre }}.
            }
          </p>
        }

        @if (sinStock().length > 0) {
          <p class="agregar__sin-stock" id="productos-sin-stock">
            <strong>Sin stock, no se pueden pedir:</strong>
            {{ nombresSinStock() }}
          </p>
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

  /** La cantidad pedida no puede superar el stock del producto elegido. */
  private readonly alcanzaElStock: ValidatorFn = (grupo): ValidationErrors | null => {
    const { productoId, cantidad } = (grupo as AgregarItemForm['form']).getRawValue();
    const producto = this.productos().find((p) => p.id === productoId);
    if (producto === undefined || typeof cantidad !== 'number' || cantidad <= producto.stock) {
      return null;
    }
    const detalle: StockInsuficiente = { nombre: producto.nombre, disponible: producto.stock };
    return { stockInsuficiente: detalle };
  };

  readonly form = new FormGroup(
    {
      productoId: new FormControl<number | null>(null, { validators: [Validators.required] }),
      cantidad: new FormControl<number>(1, {
        nonNullable: true,
        validators: [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)],
      }),
    },
    { validators: [this.alcanzaElStock] },
  );

  constructor() {
    // Cuando llega un menu nuevo (stock refrescado) se revalida contra ese stock.
    effect(() => {
      this.productos();
      this.form.updateValueAndValidity();
    });
  }

  protected readonly bebidas = computed(() =>
    this.productos().filter((producto) => producto.categoria === 'BEBIDA'),
  );
  protected readonly comidas = computed(() =>
    this.productos().filter((producto) => producto.categoria === 'COMIDA'),
  );

  protected readonly sinStock = computed(() =>
    this.productos().filter((producto) => producto.stock === 0),
  );
  protected readonly nombresSinStock = computed(() =>
    this.sinStock()
      .map((producto) => producto.nombre)
      .join(', '),
  );

  protected textoStock(producto: Producto): string {
    if (producto.stock === 0) {
      return 'sin stock';
    }
    return producto.stock === 1 ? 'queda 1' : `quedan ${producto.stock}`;
  }

  protected stockInsuficiente(): StockInsuficiente | null {
    return (this.form.getError('stockInsuficiente') as StockInsuficiente | null) ?? null;
  }

  protected descripcionCantidad(): string | null {
    const ids = [
      this.cantidadInvalida() ? 'cantidad-error' : null,
      this.stockInsuficiente() ? 'cantidad-stock-error' : null,
    ].filter((id) => id !== null);
    return ids.length > 0 ? ids.join(' ') : null;
  }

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
