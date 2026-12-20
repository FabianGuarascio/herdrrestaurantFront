import { Component, computed, input, output } from '@angular/core';

import { Producto } from '../../core/models/producto';
import { nivelStock } from '../../core/services/nivel-stock';
import { EstanteProducto } from './estante-producto';

export interface ReposicionSolicitada {
  producto: Producto;
  cantidad: number;
}

/**
 * Una heladera (una por categoria): cada producto ocupa un estante.
 *
 * Es solo presentacion: el stock viene del backend via la pagina y la reposicion se
 * delega hacia arriba con eventos.
 */
@Component({
  selector: 'app-heladera',
  imports: [EstanteProducto],
  template: `
    <section class="stock__grupo heladera" [attr.aria-labelledby]="tituloId()">
      <div class="heladera__cabecera">
        <h3 [id]="tituloId()">{{ titulo() }}</h3>
        <p class="heladera__resumen">{{ resumen() }}</p>
      </div>

      <div class="heladera__interior">
        <span class="heladera__manija" aria-hidden="true"></span>
        <ul class="heladera__estantes stock__lista">
          @for (producto of productos(); track producto.id) {
            <li
              app-estante-producto
              [producto]="producto"
              [reponiendo]="reponiendoId() === producto.id"
              [enCurso]="ingresandoId() === producto.id"
              (abrir)="abrirReponer.emit(producto)"
              (confirmar)="reponer.emit({ producto, cantidad: $event })"
              (cancelar)="cancelarReponer.emit()"
            ></li>
          }
        </ul>
      </div>
      <div class="heladera__patas" aria-hidden="true"><span></span><span></span></div>
    </section>
  `,
  styleUrl: './heladera.scss',
})
export class Heladera {
  /** Identificador estable del grupo (p. ej. `bebidas`), base de los ids del DOM. */
  readonly grupoId = input.required<string>();
  readonly titulo = input.required<string>();
  readonly productos = input.required<Producto[]>();
  readonly reponiendoId = input<number | null>(null);
  readonly ingresandoId = input<number | null>(null);

  readonly abrirReponer = output<Producto>();
  readonly reponer = output<ReposicionSolicitada>();
  readonly cancelarReponer = output<void>();

  protected readonly tituloId = computed(() => `grupo-${this.grupoId()}`);

  /** Resumen en texto de la heladera: lo que se ve "de un golpe de vista", tambien en texto. */
  protected readonly resumen = computed(() => {
    const productos = this.productos();
    const sinStock = productos.filter((p) => nivelStock(p.stock) === 'SIN_STOCK').length;
    const bajos = productos.filter((p) => nivelStock(p.stock) === 'BAJO').length;
    const partes = [`${productos.length} ${productos.length === 1 ? 'producto' : 'productos'}`];
    if (sinStock > 0) {
      partes.push(`${sinStock} sin stock`);
    }
    if (bajos > 0) {
      partes.push(`${bajos} con stock bajo`);
    }
    return partes.join(' · ');
  });
}
