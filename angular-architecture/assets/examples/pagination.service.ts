// Example: query parameters as a signal with a safe initial value.
// See references/signals-and-data-flow.md

import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PaginationService {
  private route = inject(ActivatedRoute);

  currentPage = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => (params.get('page') ? +params.get('page')! : 1)),
      map((page) => (Number.isNaN(page) || page < 1 ? 1 : page)),
    ),
    { initialValue: 1 },
  );
}
