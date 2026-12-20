import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { Mesa } from '../../core/models/mesa';
import { MesasService } from '../../core/services/mesas';
import { MesaCard } from './mesa-card';

/**
 * Pantalla del salon: la grilla de mesas siempre visible, con la comanda de la mesa
 * seleccionada en el panel lateral (ruta hija).
 */
@Component({
  selector: 'app-mesas-page',
  imports: [MesaCard, RouterOutlet],
  template: `
    <div class="salon">
      <section class="salon__mesas" aria-labelledby="titulo-mesas">
        <div class="salon__titulo">
          <h2 id="titulo-mesas">Mesas</h2>
          <button type="button" [disabled]="cargando()" (click)="recargar()">Actualizar</button>
        </div>

        @if (errorAccion(); as mensaje) {
          <div class="alerta-error" role="alert">
            <span>{{ mensaje }}</span>
            <button type="button" (click)="descartarError()">Entendido</button>
          </div>
        }

        @if (error(); as mensaje) {
          <div class="alerta-error" role="alert">
            <span>{{ mensaje }}</span>
            <button type="button" (click)="recargar()">Reintentar</button>
          </div>
        }

        @if (cargando()) {
          <p role="status" class="texto-suave">Cargando mesas…</p>
        }

        @if (!cargando() && !error() && mesas().length === 0) {
          <p class="texto-suave">No hay mesas cargadas.</p>
        }

        @if (mesas().length > 0) {
          <ul class="salon__grilla">
            @for (mesa of mesas(); track mesa.id) {
              <li>
                <app-mesa-card
                  [mesa]="mesa"
                  [enCurso]="accionEnCurso()"
                  [seleccionada]="mesa.id === mesaSeleccionada()"
                  (ocupar)="ocupar(mesa, $event)"
                  (liberar)="liberar(mesa)"
                  (verComanda)="verComanda(mesa)"
                />
              </li>
            }
          </ul>
        }
      </section>

      <aside class="salon__panel" aria-label="Comanda de la mesa seleccionada">
        <router-outlet />
      </aside>
    </div>
  `,
  styleUrl: './mesas-page.scss',
})
export class MesasPage {
  private readonly mesasService = inject(MesasService);
  private readonly router = inject(Router);

  protected readonly mesas = this.mesasService.mesas;
  protected readonly cargando = this.mesasService.cargando;
  protected readonly error = this.mesasService.error;
  protected readonly errorAccion = this.mesasService.errorAccion;
  protected readonly accionEnCurso = this.mesasService.accionEnCurso;

  private readonly seleccionada = signal<number | null>(null);
  protected readonly mesaSeleccionada = computed(() => this.seleccionada());

  constructor() {
    this.mesasService.cargarMesas();
  }

  protected recargar(): void {
    this.mesasService.cargarMesas();
  }

  protected descartarError(): void {
    this.mesasService.limpiarError();
  }

  protected ocupar(mesa: Mesa, comensales: number): void {
    this.mesasService.ocupar(mesa.id, comensales).subscribe({
      complete: () => this.recargarSiHuboConflicto(),
    });
  }

  protected liberar(mesa: Mesa): void {
    this.mesasService.liberar(mesa.id).subscribe({
      next: () => {
        if (this.seleccionada() === mesa.id) {
          this.seleccionada.set(null);
          void this.router.navigate(['/mesas']);
        }
      },
      complete: () => this.recargarSiHuboConflicto(),
    });
  }

  protected verComanda(mesa: Mesa): void {
    this.seleccionada.set(mesa.id);
    void this.router.navigate(['/mesas', mesa.id, 'comanda']);
  }

  /**
   * Un 409 significa que la mesa cambio por fuera de esta sesion: se recarga la grilla.
   * El mensaje del backend vive en `errorAccion` y sobrevive a la recarga.
   */
  private recargarSiHuboConflicto(): void {
    if (this.mesasService.errorAccion() !== null) {
      this.mesasService.cargarMesas();
    }
  }
}
