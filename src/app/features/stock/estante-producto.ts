import {
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

import { Producto } from '../../core/models/producto';
import { nivelStock, textoNivelStock } from '../../core/services/nivel-stock';
import { ReponerStockForm } from './reponer-stock-form';
import { LUGARES_POR_ESTANTE, unidadesHeladera } from './unidades-heladera';

/** Ancho y alto (en unidades del viewBox) de cada lugar del estante. */
const ANCHO_LUGAR = 22;
const ALTO_LUGAR = 48;

/**
 * Un estante de la heladera: el producto, sus unidades dibujadas y la reposicion.
 *
 * El dibujo es decorativo (`aria-hidden`): la cantidad exacta y el nivel estan siempre en
 * texto visible, que es lo que lee el lector de pantalla.
 */
@Component({
  selector: 'li[app-estante-producto]',
  imports: [ReponerStockForm],
  host: {
    class: 'producto estante',
    '[class.producto--sin-stock]': "nivel() === 'SIN_STOCK'",
    '[class.producto--bajo]': "nivel() === 'BAJO'",
    '[attr.data-nivel]': 'nivel()',
  },
  template: `
    <div class="estante__cabecera">
      <span class="estante__nombre">{{ producto().nombre }}</span>
      <span class="estante__cantidad">
        {{ producto().stock }} {{ producto().stock === 1 ? 'unidad' : 'unidades' }}
      </span>
    </div>

    <div class="estante__vitrina">
      <svg
        class="estante__dibujo"
        aria-hidden="true"
        focusable="false"
        [attr.viewBox]="viewBox"
        [attr.data-forma]="forma()"
      >
        @for (lleno of unidades().lugares; track $index) {
          <g
            class="unidad"
            [class.unidad--llena]="lleno"
            [class.unidad--vacia]="!lleno"
            [attr.transform]="'translate(' + $index * anchoLugar + ' 0)'"
          >
            @if (forma() === 'botella') {
              <rect class="unidad__tapa" x="8" y="2" width="6" height="4" rx="1" />
              <rect class="unidad__cuerpo" x="8.5" y="6" width="5" height="9" />
              <rect class="unidad__cuerpo" x="4" y="14" width="14" height="32" rx="3.5" />
              <rect class="unidad__etiqueta" x="4" y="25" width="14" height="9" />
            } @else {
              <rect class="unidad__tapa" x="1" y="25" width="20" height="5" rx="1.5" />
              <rect class="unidad__cuerpo" x="2" y="29" width="18" height="17" rx="2.5" />
              <rect class="unidad__etiqueta" x="5" y="35" width="12" height="4" rx="1" />
            }
          </g>
        }
      </svg>
      @if (unidades().excedente > 0) {
        <span class="estante__excedente" aria-hidden="true">+{{ unidades().excedente }}</span>
      }
    </div>

    <div class="estante__pie">
      <span
        class="estante__nivel"
        [class.estante__nivel--sin-stock]="nivel() === 'SIN_STOCK'"
        [class.estante__nivel--bajo]="nivel() === 'BAJO'"
      >
        {{ textoNivel() }}
      </span>
      @if (!reponiendo()) {
        <button
          #botonReponer
          type="button"
          class="estante__accion"
          [attr.aria-label]="'Reponer ' + producto().nombre"
          (click)="abrir.emit()"
        >
          Reponer
        </button>
      }
    </div>

    @if (reponiendo()) {
      <app-reponer-stock-form
        [productoId]="producto().id"
        [nombreProducto]="producto().nombre"
        [enCurso]="enCurso()"
        (confirmar)="confirmar.emit($event)"
        (cancelar)="cancelar.emit()"
      />
    }
  `,
  styleUrl: './estante-producto.scss',
})
export class EstanteProducto {
  readonly producto = input.required<Producto>();
  /** El formulario de reposicion de este producto esta abierto. */
  readonly reponiendo = input(false);
  /** La reposicion de este producto esta en curso contra el backend. */
  readonly enCurso = input(false);

  readonly abrir = output<void>();
  readonly confirmar = output<number>();
  readonly cancelar = output<void>();

  protected readonly anchoLugar = ANCHO_LUGAR;
  protected readonly viewBox = `0 0 ${ANCHO_LUGAR * LUGARES_POR_ESTANTE} ${ALTO_LUGAR}`;

  protected readonly nivel = computed(() => nivelStock(this.producto().stock));
  protected readonly textoNivel = computed(() => textoNivelStock(this.producto().stock));
  protected readonly unidades = computed(() => unidadesHeladera(this.producto().stock));
  protected readonly forma = computed(() =>
    this.producto().categoria === 'BEBIDA' ? 'botella' : 'vianda',
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly botonReponer = viewChild<ElementRef<HTMLButtonElement>>('botonReponer');
  private estabaReponiendo = false;

  constructor() {
    // Al cerrarse el formulario (confirmado o cancelado) el foco vuelve a "Reponer",
    // salvo que el usuario ya lo haya llevado a otro lado (p. ej. otro producto).
    afterRenderEffect(() => {
      const reponiendo = this.reponiendo();
      const boton = this.botonReponer()?.nativeElement;
      if (this.estabaReponiendo && !reponiendo && boton && this.focoHuerfanoOInterno()) {
        boton.focus();
      }
      this.estabaReponiendo = reponiendo;
    });
  }

  private focoHuerfanoOInterno(): boolean {
    const activo = this.document.activeElement;
    return !activo || activo === this.document.body || this.host.nativeElement.contains(activo);
  }
}
