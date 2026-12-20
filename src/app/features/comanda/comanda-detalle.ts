import { Component, computed, input } from '@angular/core';

import { Comanda } from '../../core/models/comanda';
import { MonedaPipe } from '../../shared/moneda-pipe';

/**
 * Detalle de la comanda de una mesa.
 *
 * El `total` se muestra tal como lo devolvio el backend: el front nunca lo recalcula.
 */
@Component({
  selector: 'app-comanda-detalle',
  imports: [MonedaPipe],
  template: `
    @if (cargando()) {
      <p role="status" class="texto-suave">Cargando comanda…</p>
    } @else if (comanda(); as detalle) {
      <div class="comanda">
        <p class="comanda__meta">
          Comanda #{{ detalle.id }}
          <span class="comanda__estado" [class.comanda__estado--cerrada]="cerrada()">
            {{ cerrada() ? 'Cerrada' : 'Abierta' }}
          </span>
        </p>

        @if (detalle.items.length === 0) {
          <p class="texto-suave">La comanda todavía no tiene items.</p>
        } @else {
          <table class="comanda__tabla">
            <caption class="visually-hidden">Items de la comanda {{ detalle.id }}</caption>
            <thead>
              <tr>
                <th scope="col">Producto</th>
                <th scope="col" class="num">Precio</th>
                <th scope="col" class="num">Cant.</th>
                <th scope="col" class="num">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              @for (item of detalle.items; track item.id) {
                <tr>
                  <td>{{ item.nombreProducto }}</td>
                  <td class="num">{{ item.precioUnitario | moneda }}</td>
                  <td class="num">{{ item.cantidad }}</td>
                  <td class="num">{{ item.subtotal | moneda }}</td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colspan="3">Total</th>
                <td class="num comanda__total">{{ detalle.total | moneda }}</td>
              </tr>
            </tfoot>
          </table>
        }
      </div>
    } @else {
      <p class="texto-suave">Esta mesa todavía no tiene comanda. Agregá un producto para crearla.</p>
    }
  `,
  styleUrl: './comanda-detalle.scss',
})
export class ComandaDetalle {
  readonly comanda = input<Comanda | null>(null);
  readonly cargando = input(false);

  protected readonly cerrada = computed(() => this.comanda()?.estado === 'CERRADA');
}
