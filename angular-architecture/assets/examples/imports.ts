// Example: import grouping, alphabetical bindings, and `type` modifiers.
// See references/conventions-and-imports.md

import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, type CanMatchFn } from '@angular/router';
import { injectQuery } from '@tanstack/angular-query';
import { firstValueFrom, forkJoin, map, switchMap, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Product } from '../interfaces/product.interface';
import { ProductsService } from '../services/products.service';

const baseUrl = environment.baseUrl;

// Groups: Angular framework -> third-party -> local relative paths.
// One statement per module. `type` for bindings erased at runtime.
// Never import `environment.development` from application code.
