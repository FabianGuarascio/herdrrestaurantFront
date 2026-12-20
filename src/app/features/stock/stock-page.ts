import { Component, computed, inject, signal } from '@angular/core';

import { Producto } from '../../core/models/producto';
import { nivelStock, textoNivelStock } from '../../core/services/nivel-stock';
import { StockService } from '../../core/services/stock';
import { ReponerStockForm } from './reponer-stock-form';

interface GrupoStock {
  id: string;
  titulo: string;
  productos: Producto[];
}

/** Pantalla de stock: productos por categoria con su nivel y la reposicion manual. */
@Component({
  selector: 'app-stock-page',
  imports: [ReponerStockForm],
  templateUrl: './stock-page.html',
  styleUrl: './stock-page.scss',
})
export class StockPage {
  private readonly stockService = inject(StockService);

  protected readonly productos = this.stockService.productos;
  protected readonly cargando = this.stockService.cargando;
  protected readonly error = this.stockService.error;
  protected readonly errorIngreso = this.stockService.errorIngreso;
  protected readonly ingresandoId = this.stockService.ingresandoId;

  /** Producto con el formulario de reposicion abierto (uno a la vez). */
  protected readonly reponiendoId = signal<number | null>(null);
  /** Ultima reposicion exitosa, para anunciarla. */
  protected readonly confirmacion = signal<string | null>(null);

  protected readonly grupos = computed<GrupoStock[]>(() => [
    { id: 'bebidas', titulo: 'Bebidas', productos: this.stockService.bebidas() },
    { id: 'comidas', titulo: 'Comidas', productos: this.stockService.comidas() },
  ]);

  protected readonly nivel = nivelStock;
  protected readonly textoNivel = textoNivelStock;

  constructor() {
    this.stockService.cargar();
  }


  protected recargar(): void {
    this.stockService.cargar();
  }

  protected abrirReponer(producto: Producto): void {
    this.stockService.limpiarErrorIngreso();
    this.confirmacion.set(null);
    this.reponiendoId.set(producto.id);
  }

  protected cancelarReponer(): void {
    this.reponiendoId.set(null);
  }

  protected reponer(producto: Producto, cantidad: number): void {
    this.confirmacion.set(null);
    this.stockService.reponer(producto.id, cantidad).subscribe((actualizado) => {
      this.reponiendoId.set(null);
      this.confirmacion.set(
        `Se repusieron ${cantidad} unidades de ${actualizado.nombre}. Stock actual: ${actualizado.stock}.`,
      );
    });
  }

  protected descartarErrorIngreso(): void {
    this.stockService.limpiarErrorIngreso();
  }
}
