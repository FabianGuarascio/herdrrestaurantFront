import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'mesas' },
  {
    path: 'mesas',
    loadComponent: () => import('./features/mesas/mesas-page').then((m) => m.MesasPage),
    children: [
      {
        path: ':mesaId/comanda',
        loadComponent: () => import('./features/comanda/comanda-page').then((m) => m.ComandaPage),
      },
    ],
  },
  {
    path: 'stock',
    loadComponent: () => import('./features/stock/stock-page').then((m) => m.StockPage),
  },
  { path: '**', redirectTo: 'mesas' },
];
