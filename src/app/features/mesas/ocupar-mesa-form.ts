import { Component, effect, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';

/**
 * Pide la cantidad de comensales para ocupar una mesa.
 *
 * Valida en el cliente contra la capacidad de la mesa: mientras el valor es invalido no se
 * emite nada, asi no se gasta un viaje al backend para un 400 previsible.
 */
@Component({
  selector: 'app-ocupar-mesa-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="ocupar">
      <label class="ocupar__label" [attr.for]="inputId()">
        Comensales (hasta {{ capacidad() }})
      </label>
      <div class="ocupar__fila">
        <input
          [id]="inputId()"
          type="number"
          inputmode="numeric"
          min="1"
          [max]="capacidad()"
          [formControl]="comensales"
          [attr.aria-invalid]="mostrarError() ? 'true' : null"
          [attr.aria-describedby]="mostrarError() ? errorId() : null"
        />
        <button
          type="button"
          class="boton-primario"
          [disabled]="comensales.invalid || enCurso()"
          (click)="emitirConfirmacion()"
        >
          {{ enCurso() ? 'Ocupando…' : 'Confirmar' }}
        </button>
        <button type="button" (click)="cancelar.emit()">Cancelar</button>
      </div>
      @if (mostrarError()) {
        <p class="error-campo" [id]="errorId()">{{ textoError() }}</p>
      }
    </div>
  `,
  styleUrl: './ocupar-mesa-form.scss',
})
export class OcuparMesaForm {
  readonly capacidad = input.required<number>();
  readonly mesaNumero = input.required<number>();
  readonly enCurso = input(false);

  readonly confirmar = output<number>();
  readonly cancelar = output<void>();

  private readonly dentroDeLaCapacidad: ValidatorFn = (control) => {
    const valor = control.value;
    if (typeof valor !== 'number' || Number.isNaN(valor)) {
      return null;
    }
    return valor > this.capacidad() ? { capacidadSuperada: true } : null;
  };

  readonly comensales = new FormControl<number | null>(null, {
    validators: [
      Validators.required,
      Validators.min(1),
      Validators.pattern(/^\d+$/),
      this.dentroDeLaCapacidad,
    ],
  });

  constructor() {
    effect(() => {
      this.capacidad();
      this.comensales.updateValueAndValidity({ emitEvent: false });
    });
  }

  protected inputId(): string {
    return `comensales-mesa-${this.mesaNumero()}`;
  }

  protected errorId(): string {
    return `comensales-error-mesa-${this.mesaNumero()}`;
  }

  protected mostrarError(): boolean {
    return this.comensales.invalid && (this.comensales.dirty || this.comensales.touched);
  }

  protected textoError(): string {
    if (this.comensales.hasError('capacidadSuperada')) {
      return `La mesa ${this.mesaNumero()} tiene capacidad para ${this.capacidad()} comensales.`;
    }
    return 'Ingresá una cantidad de comensales de al menos 1.';
  }

  protected emitirConfirmacion(): void {
    const valor = this.comensales.value;
    if (this.comensales.invalid || typeof valor !== 'number') {
      this.comensales.markAsTouched();
      return;
    }
    this.confirmar.emit(valor);
  }
}
