import { Component, computed, input, output, signal } from '@angular/core';

import { Mesa } from '../../core/models/mesa';
import { OcuparMesaForm } from './ocupar-mesa-form';

/**
 * Tarjeta de una mesa del salon.
 *
 * Presentacional: no habla con la API. El estado se comunica con texto ademas de color,
 * para que se perciba sin depender de la vision del color (WCAG AA).
 */
@Component({
  selector: 'app-mesa-card',
  imports: [OcuparMesaForm],
  template: `
    <article
      class="mesa"
      [class.mesa--ocupada]="ocupada()"
      [class.mesa--activa]="seleccionada()"
      [class.mesa--compacta]="compacta()"
    >
      @if (!compacta()) {
        <header class="mesa__header">
          <h3 class="mesa__numero">Mesa {{ mesa().numero }}</h3>
          <span class="mesa__estado" [class.mesa__estado--ocupada]="ocupada()">
            {{ ocupada() ? 'Ocupada' : 'Libre' }}
          </span>
        </header>

        <dl class="mesa__datos">
          <div>
            <dt>Capacidad</dt>
            <dd>{{ mesa().capacidad }}</dd>
          </div>
          @if (ocupada()) {
            <div>
              <dt>Comensales</dt>
              <dd>{{ mesa().comensales }}</dd>
            </div>
          }
        </dl>
      }

      @if (conComandaAbierta()) {
        <p class="mesa__nota" [id]="notaId()">Tiene una comanda abierta. Cerrala para liberar la mesa.</p>
      }

      <div class="mesa__acciones">
        @if (ocupada()) {
          <button
            type="button"
            class="boton-primario"
            [attr.aria-label]="'Ver comanda de la mesa ' + mesa().numero"
            (click)="verComanda.emit()"
          >
            Ver comanda
          </button>
          <button
            type="button"
            [disabled]="conComandaAbierta() || enCurso()"
            [attr.aria-label]="'Liberar mesa ' + mesa().numero"
            [attr.aria-describedby]="conComandaAbierta() ? notaId() : null"
            (click)="liberar.emit()"
          >
            Liberar
          </button>
        } @else if (!ocuparAbierto()) {
          <button
            type="button"
            class="boton-primario"
            [attr.aria-label]="'Ocupar mesa ' + mesa().numero"
            [disabled]="enCurso()"
            (click)="abrirOcupar()"
          >
            Ocupar
          </button>
        }
      </div>

      @if (ocuparAbierto() && !ocupada()) {
        <app-ocupar-mesa-form
          [capacidad]="mesa().capacidad"
          [mesaNumero]="mesa().numero"
          [enCurso]="enCurso()"
          (confirmar)="confirmarOcupar($event)"
          (cancelar)="cerrarOcupar()"
        />
      }
    </article>
  `,
  styleUrl: './mesa-card.scss',
})
export class MesaCard {
  readonly mesa = input.required<Mesa>();
  readonly enCurso = input(false);
  readonly seleccionada = input(false);
  /**
   * Modo barra de acciones: oculta numero, estado y datos porque los muestra quien la
   * contiene (el plano del salon). Las acciones y la nota de comanda abierta se mantienen.
   */
  readonly compacta = input(false);

  readonly ocupar = output<number>();
  readonly liberar = output<void>();
  readonly verComanda = output<void>();

  protected readonly ocuparAbierto = signal(false);

  protected readonly ocupada = computed(() => this.mesa().estado === 'OCUPADA');
  protected readonly conComandaAbierta = computed(() => this.mesa().comandaAbiertaId !== null);

  protected notaId(): string {
    return `mesa-${this.mesa().numero}-nota`;
  }

  /** Publico para que el plano abra el formulario al clickear el dibujo de la mesa. */
  abrirOcupar(): void {
    this.ocuparAbierto.set(true);
  }

  protected cerrarOcupar(): void {
    this.ocuparAbierto.set(false);
  }

  protected confirmarOcupar(comensales: number): void {
    this.ocuparAbierto.set(false);
    this.ocupar.emit(comensales);
  }
}
