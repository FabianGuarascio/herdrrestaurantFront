import { Pipe, PipeTransform } from '@angular/core';

/** Formatea un monto en pesos. El valor siempre viene calculado por el backend. */
@Pipe({ name: 'moneda' })
export class MonedaPipe implements PipeTransform {
  private readonly formato = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  transform(valor: number | null | undefined): string {
    if (valor === null || valor === undefined || Number.isNaN(valor)) {
      return '—';
    }
    return this.formato.format(valor);
  }
}
