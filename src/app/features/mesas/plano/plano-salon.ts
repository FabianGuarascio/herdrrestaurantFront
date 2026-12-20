import { Component, input, output } from '@angular/core';

import { Mesa } from '../../../core/models/mesa';
import { MesaPlano } from './mesa-plano';

/** Pedido de ocupar una mesa desde el plano. */
export interface OcuparDesdePlano {
  mesa: Mesa;
  comensales: number;
}

/**
 * Plano del salon: las mesas dibujadas sobre el piso, en el orden de su numero.
 *
 * Presentacional: recibe las mesas de quien lo usa y reemite las acciones con la mesa.
 * La disposicion es una grilla fluida y no coordenadas fijas porque el contrato no trae
 * posiciones: asi entra cualquier cantidad de mesas sin inventar datos.
 */
@Component({
  selector: 'app-plano-salon',
  imports: [MesaPlano],
  template: `
    <div class="plano">
      <div class="plano__barra" aria-hidden="true">Barra</div>

      <ul class="plano__mesas" aria-label="Plano del salón">
        @for (mesa of mesas(); track mesa.id) {
          <li>
            <app-mesa-plano
              [mesa]="mesa"
              [enCurso]="enCurso()"
              [seleccionada]="mesa.id === seleccionadaId()"
              (ocupar)="ocupar.emit({ mesa, comensales: $event })"
              (liberar)="liberar.emit(mesa)"
              (verComanda)="verComanda.emit(mesa)"
            />
          </li>
        }
      </ul>

      <div class="plano__entrada" aria-hidden="true">Entrada</div>
    </div>

    <ul class="leyenda" aria-label="Referencias del plano">
      <li>
        <span class="leyenda__muestra leyenda__muestra--libre" aria-hidden="true"></span>Mesa libre
      </li>
      <li>
        <span class="leyenda__muestra leyenda__muestra--ocupada" aria-hidden="true"></span>Mesa
        ocupada
      </li>
      <li>
        <span class="leyenda__silla leyenda__silla--sentado" aria-hidden="true"></span>Comensal
        sentado
      </li>
      <li><span class="leyenda__silla" aria-hidden="true"></span>Lugar vacío</li>
      <li><span class="leyenda__ticket" aria-hidden="true"></span>Comanda abierta</li>
    </ul>
  `,
  styleUrl: './plano-salon.scss',
})
export class PlanoSalon {
  readonly mesas = input.required<Mesa[]>();
  readonly enCurso = input(false);
  readonly seleccionadaId = input<number | null>(null);

  readonly ocupar = output<OcuparDesdePlano>();
  readonly liberar = output<Mesa>();
  readonly verComanda = output<Mesa>();
}
