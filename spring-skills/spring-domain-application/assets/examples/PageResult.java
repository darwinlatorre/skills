package com.example.app.shared.application.query.result;

import java.util.List;
import java.util.function.Function;

/**
 * One page of results and whether another page follows. It does not carry a
 * total, so producing it never needs a count query.
 *
 * @param items
 *            the results on this page, possibly empty
 * @param page
 *            the zero-based page index
 * @param size
 *            the requested page size
 * @param hasNext
 *            whether a following page has at least one result
 */
public record PageResult<T>(
        List<T> items,
        int page,
        int size,
        boolean hasNext
) {
    public PageResult {
        items = List.copyOf(items);
    }

    public <R> PageResult<R> map(Function<? super T, ? extends R> mapper) {
        return new PageResult<>(
                items.stream().<R>map(mapper).toList(),
                page,
                size,
                hasNext
        );
    }
}
