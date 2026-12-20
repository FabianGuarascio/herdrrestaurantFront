import { Component, computed, effect, inject, input } from '@angular/core';
import { Router } from '@angular/router';

import { ComandasService } from '../../core/services/comandas';
import { MesasService } from '../../core/services/mesas';
import { ProductosService } from '../../core/services/productos';
import { AgregarItemForm, ItemAAgregar } from './agregar-item-form';
import { ComandaDetalle } from './comanda-detalle';

/**
 * Panel con la comanda de la mesa seleccionada.
 *
 * `mesaId` llega de la ruta por `withComponentInputBinding()`.
 */
@Component({
  selector: 'app-comanda-page',
  imports: [AgregarItemForm, ComandaDetalle],
  template: `
    <section class="panel" aria-labelledby="titulo-comanda">
      <div class="panel__titulo">
        <h2 id="titulo-comanda">
          @if (mesa(); as actual) {
            Comanda de la mesa {{ actual.numero }}
          } @else {
            Comanda
          }
        </h2>
        <button type="button" (click)="cerrarPanel()" aria-label="Cerrar el panel de la comanda">
          Cerrar panel
        </button>
      </div>

      @if (mesaInexistente()) {
        <p class="texto-suave">No se encontró la mesa {{ mesaId() }}.</p>
      } @else {
        @if (errorAccion(); as mensaje) {
          <div class="alerta-error" role="alert">
            <span>{{ mensaje }}</span>
            <button type="button" (click)="descartarError()">Entendido</button>
          </div>
        }

        @if (errorComanda(); as mensaje) {
          <div class="alerta-error" role="alert">
            <span>{{ mensaje }}</span>
            <button type="button" (click)="recargarComanda()">Reintentar</button>
          </div>
        }

        @if (errorProductos(); as mensaje) {
          <div class="alerta-error" role="alert">
            <span>{{ mensaje }}</span>
            <button type="button" (click)="recargarProductos()">Reintentar menú</button>
          </div>
        }

        <app-comanda-detalle [comanda]="comanda()" [cargando]="cargandoComanda()" />

        @if (!cerrada()) {
          <app-agregar-item-form
            [productos]="productos()"
            [cargandoProductos]="cargandoProductos()"
            [enCurso]="accionEnCurso()"
            (agregar)="agregarItem($event)"
          />

          @if (comanda(); as detalle) {
            <div class="panel__acciones">
              <button
                type="button"
                class="boton-primario"
                [disabled]="accionEnCurso()"
                [attr.aria-label]="'Cerrar la comanda ' + detalle.id"
                (click)="cerrarComanda(detalle.id)"
              >
                {{ accionEnCurso() ? 'Cerrando…' : 'Cerrar comanda' }}
              </button>
            </div>
          }
        } @else {
          <p class="texto-suave">Comanda cerrada. Ya se puede liberar la mesa.</p>
        }
      }
    </section>
  `,
  styleUrl: './comanda-page.scss',
})
export class ComandaPage {
  readonly mesaId = input.required<string>();

  private readonly mesasService = inject(MesasService);
  private readonly comandasService = inject(ComandasService);
  private readonly productosService = inject(ProductosService);
  private readonly router = inject(Router);

  protected readonly comanda = this.comandasService.comanda;
  protected readonly cargandoComanda = this.comandasService.cargando;
  protected readonly errorComanda = this.comandasService.error;
  protected readonly errorAccion = this.comandasService.errorAccion;
  protected readonly accionEnCurso = this.comandasService.accionEnCurso;

  protected readonly productos = this.productosService.productos;
  protected readonly cargandoProductos = this.productosService.cargando;
  protected readonly errorProductos = this.productosService.error;

  private readonly mesaIdNumero = computed(() => Number(this.mesaId()));
  protected readonly mesa = computed(() => this.mesasService.mesaPorId(this.mesaIdNumero()));
  protected readonly mesaInexistente = computed(
    () => this.mesasService.mesas().length > 0 && this.mesa() === undefined,
  );
  protected readonly cerrada = computed(() => this.comanda()?.estado === 'CERRADA');

  /** Ultima mesa y comanda para las que ya se disparo una carga. */
  private mesaCargada: number | undefined;
  private comandaCargada: number | null | undefined;

  constructor() {
    this.mesasService.cargarMesas();
    // El stock cambia todo el tiempo (otros mozos, reposiciones): se pide fresco al abrir.
    this.productosService.recargarProductos();

    effect(() => {
      const mesaId = this.mesaIdNumero();
      const mesa = this.mesa();

      if (this.mesaCargada !== mesaId) {
        this.mesaCargada = mesaId;
        this.comandaCargada = undefined;
        this.comandasService.limpiar();
      }

      if (mesa === undefined) {
        return;
      }

      const comandaId = mesa.comandaAbiertaId;
      if (this.comandaCargada === comandaId) {
        return;
      }
      this.comandaCargada = comandaId;
      if (comandaId !== null) {
        this.comandasService.obtener(comandaId).subscribe();
      }
    });
  }

  protected descartarError(): void {
    this.comandasService.limpiarError();
  }

  protected recargarComanda(): void {
    const comandaId = this.mesa()?.comandaAbiertaId;
    if (comandaId !== null && comandaId !== undefined) {
      this.comandasService.obtener(comandaId).subscribe();
    }
  }

  protected recargarProductos(): void {
    this.productosService.recargarProductos();
  }

  protected cerrarPanel(): void {
    void this.router.navigate(['/mesas']);
  }

  /**
   * Si la mesa no tiene comanda abierta se crea con este item; si ya la tiene, se agrega.
   * En los dos casos se pinta la comanda que devuelve el backend, con su total.
   *
   * Al terminar, salga bien o mal, se vuelve a pedir el menu: el backend descuenta el stock
   * al agregar, y un 409 de stock insuficiente significa que el stock que mostramos quedo
   * viejo (otro mozo lo consumio). El error ya lo muestra `errorAccion` con su `message`.
   */
  protected agregarItem(item: ItemAAgregar): void {
    const refrescarStock = () => this.productosService.recargarProductos();

    const comandaAbierta = this.comanda();
    if (comandaAbierta !== null && comandaAbierta.estado === 'ABIERTA') {
      this.comandasService
        .agregarItem(comandaAbierta.id, item.productoId, item.cantidad)
        .subscribe({ complete: refrescarStock });
      return;
    }

    const mesa = this.mesa();
    if (mesa === undefined) {
      return;
    }
    this.comandasService.crear(mesa.id, [item]).subscribe({
      next: (creada) => {
        this.comandaCargada = creada.id;
        this.mesasService.cargarMesas();
      },
      complete: refrescarStock,
    });
  }

  protected cerrarComanda(comandaId: number): void {
    this.comandasService.cerrar(comandaId).subscribe(() => {
      this.comandaCargada = null;
      this.mesasService.cargarMesas();
    });
  }
}
