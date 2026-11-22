// Example: experience routes with a persistent shell and parameterized pages.
// See references/routing-and-layouts.md

import { Routes } from '@angular/router';

import { StoreFrontLayout } from './layouts/store-front-layout/store-front-layout';
import { GenderPage } from './pages/gender-page/gender-page';
import { HomePage } from './pages/home-page/home-page';
import { NotFoundPage } from './pages/not-found-page/not-found-page';
import { ProductPage } from './pages/product-page/product-page';

export const storeFrontRoutes: Routes = [
  {
    path: '',
    component: StoreFrontLayout,
    children: [
      { path: '', component: HomePage },
      { path: 'gender/:gender', component: GenderPage },
      { path: 'product/:idSlug', component: ProductPage },
      { path: '**', component: NotFoundPage },
    ],
  },
];

export default storeFrontRoutes;
