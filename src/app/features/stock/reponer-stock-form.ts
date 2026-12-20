import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

/** Pide la cantidad a reponer de un producto y la confirma. */
@Component({
  selector: 'app-reponer-stock-form',
  imports: [ReactiveFormsModule],
  template: `
    <div class="reponer">
      <label [attr.for]="inputId()">Unidades a reponer de {{ nombreProducto() }}</label>
      <div class="reponer__fila">
        <input
          #campo
          [id]="inputId()"
          type="number"
          inputmode="numeric"
          min="1"
          [formControl]="cantidad"
          [attr.aria-invalid]="mostrarError() ? 'true' : null"
          [attr.aria-describedby]="mostrarError() ? errorId() : null"
          (keydown.enter)="emitirConfirmacion()"
        />
        <button
          type="button"
          class="boton-primario"
          [disabled]="cantidad.invalid || enCurso()"
          (click)="emitirConfirmacion()"
        >
          {{ enCurso() ? 'Reponiendo…' : 'Confirmar' }}
        </button>
        <button type="button" [disabled]="enCurso()" (click)="cancelar.emit()">Cancelar</button>
      </div>
      @if (mostrarError()) {
        <p class="error-campo" [id]="errorId()">La cantidad tiene que ser un entero de al menos 1.</p>
      }
    </div>
  `,
  styles: `
    .reponer {
      margin-top: 0.6rem;

      label {
        display: block;
        font-size: 0.8125rem;
        color: var(--color-texto-suave);
        margin-bottom: 0.2rem;
      }

      &__fila {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      input {
        width: 5.5rem;
      }
    }
  `,
})
export class ReponerStockForm {
  readonly productoId = input.required<number>();
  readonly nombreProducto = input.required<string>();
  readonly enCurso = input(false);

  readonly confirmar = output<number>();
  readonly cancelar = output<void>();

  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');

  readonly cantidad = new FormControl<number | null>(null, {
    validators: [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)],
  });

  constructor() {
    // Al desplegar el formulario el foco va directo a la cantidad.
    afterNextRender(() => this.campo().nativeElement.focus());
  }

  protected inputId(): string {
    return `reponer-${this.productoId()}`;
  }

  protected errorId(): string {
    return `reponer-error-${this.productoId()}`;
  }

  protected mostrarError(): boolean {
    return this.cantidad.invalid && (this.cantidad.dirty || this.cantidad.touched);
  }

  protected emitirConfirmacion(): void {
    const valor = this.cantidad.value;
    if (this.cantidad.invalid || typeof valor !== 'number' || this.enCurso()) {
      this.cantidad.markAsTouched();
      return;
    }
    this.confirmar.emit(valor);
  }
}
