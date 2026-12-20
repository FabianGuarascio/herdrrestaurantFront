import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

import { Mesa } from '../../../core/models/mesa';
import { MesaCard } from '../mesa-card';
import { geometriaMesa } from './geometria-mesa';

/**
 * Una mesa dibujada en el plano del salon.
 *
 * El dibujo (SVG) es decorativo para los lectores de pantalla: el estado se comunica con
 * texto visible debajo del dibujo y con el nombre accesible del boton, que incluye numero,
 * estado, comensales y si hay comanda abierta. Color y forma son refuerzos, no la fuente.
 *
 * Clickear el dibujo hace la accion principal de la mesa: ver la comanda si esta ocupada,
 * u ocuparla si esta libre. El resto de las acciones queda en la tarjeta compacta.
 */
@Component({
  selector: 'app-mesa-plano',
  imports: [MesaCard],
  template: `
    <div
      class="estacion"
      [class.estacion--ocupada]="ocupada()"
      [class.estacion--activa]="seleccionada()"
    >
      <button
        type="button"
        class="estacion__mesa"
        [attr.aria-label]="etiqueta()"
        [attr.aria-current]="seleccionada() ? 'true' : null"
        (click)="activar()"
      >
        <span class="estacion__dibujo">
          <svg
            class="dibujo"
            [class.dibujo--ocupada]="ocupada()"
            [attr.viewBox]="viewBox()"
            [attr.width]="geometria().ancho"
            [attr.height]="geometria().alto"
            aria-hidden="true"
            focusable="false"
          >
            @for (silla of sillas(); track $index) {
              <rect
                class="dibujo__silla"
                [class.dibujo__silla--ocupada]="silla.ocupada"
                [attr.x]="silla.x"
                [attr.y]="silla.y"
                [attr.width]="silla.ancho"
                [attr.height]="silla.alto"
                rx="4"
              />
            }
            <rect
              class="dibujo__tablero"
              [attr.x]="geometria().tablero.x"
              [attr.y]="geometria().tablero.y"
              [attr.width]="geometria().tablero.ancho"
              [attr.height]="geometria().tablero.alto"
              [attr.rx]="radioTablero()"
            />
            <text
              class="dibujo__numero"
              [attr.x]="geometria().ancho / 2"
              [attr.y]="geometria().alto / 2"
              text-anchor="middle"
              dominant-baseline="central"
            >
              {{ mesa().numero }}
            </text>
            @if (conComandaAbierta()) {
              <g class="dibujo__comanda" [attr.transform]="posicionComanda()">
                <rect width="14" height="17" rx="2" />
                <line x1="3.5" y1="5" x2="10.5" y2="5" />
                <line x1="3.5" y1="8.5" x2="10.5" y2="8.5" />
                <line x1="3.5" y1="12" x2="8" y2="12" />
              </g>
            }
          </svg>
        </span>

        <span class="estacion__rotulo">
          <span class="estacion__numero">Mesa {{ mesa().numero }}</span>
          <span class="estacion__estado" [class.estacion__estado--ocupada]="ocupada()">
            {{ ocupada() ? 'Ocupada' : 'Libre' }}
          </span>
        </span>
        <span class="estacion__detalle">
          @if (ocupada()) {
            {{ mesa().comensales }} de {{ mesa().capacidad }} comensales
          } @else {
            Capacidad {{ mesa().capacidad }}
          }
        </span>
        @if (conComandaAbierta()) {
          <span class="estacion__comanda">Comanda abierta</span>
        }
      </button>

      <app-mesa-card
        [compacta]="true"
        [mesa]="mesa()"
        [enCurso]="enCurso()"
        [seleccionada]="seleccionada()"
        (ocupar)="ocupar.emit($event)"
        (liberar)="liberar.emit()"
        (verComanda)="verComanda.emit()"
      />
    </div>
  `,
  styleUrl: './mesa-plano.scss',
})
export class MesaPlano {
  readonly mesa = input.required<Mesa>();
  readonly enCurso = input(false);
  readonly seleccionada = input(false);

  readonly ocupar = output<number>();
  readonly liberar = output<void>();
  readonly verComanda = output<void>();

  private readonly card = viewChild.required(MesaCard);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly ocupada = computed(() => this.mesa().estado === 'OCUPADA');
  protected readonly conComandaAbierta = computed(() => this.mesa().comandaAbiertaId !== null);

  protected readonly geometria = computed(() => geometriaMesa(this.mesa().capacidad));
  protected readonly viewBox = computed(
    () => `0 0 ${this.geometria().ancho} ${this.geometria().alto}`,
  );
  protected readonly radioTablero = computed(() => {
    const g = this.geometria();
    return g.forma === 'redonda' ? g.tablero.ancho / 2 : 6;
  });

  /** Las primeras `comensales` sillas se dibujan ocupadas. */
  protected readonly sillas = computed(() => {
    const sentados = this.ocupada() ? this.mesa().comensales : 0;
    return this.geometria().sillas.map((silla, i) => ({ ...silla, ocupada: i < sentados }));
  });

  /** El ticket de comanda abierta va en la esquina superior derecha del tablero. */
  protected readonly posicionComanda = computed(() => {
    const t = this.geometria().tablero;
    return `translate(${t.x + t.ancho - 18} ${t.y + 4})`;
  });

  /** Nombre accesible del boton: todo lo que el dibujo comunica, en texto. */
  readonly etiqueta = computed(() => {
    const m = this.mesa();
    const partes = [`Mesa ${m.numero}`];
    if (this.ocupada()) {
      partes.push('ocupada', `${m.comensales} de ${m.capacidad} comensales`);
    } else {
      partes.push('libre', `capacidad ${m.capacidad}`);
    }
    if (this.conComandaAbierta()) {
      partes.push('con comanda abierta');
    }
    const accion = this.ocupada() ? 'Ver comanda' : 'Ocupar';
    return `${partes.join(', ')}. ${accion}`;
  });

  protected activar(): void {
    if (this.ocupada()) {
      this.verComanda.emit();
      return;
    }
    this.card().abrirOcupar();
    // El foco va al campo de comensales para que el teclado siga el flujo.
    afterNextRender(
      () =>
        this.host.nativeElement.querySelector<HTMLInputElement>('input[type="number"]')?.focus(),
      { injector: this.injector },
    );
  }
}
