package com.example.app.products.application.port.in;

import com.example.app.products.application.query.list.ListProductsQuery;
import com.example.app.products.application.query.result.ProductResult;
import com.example.app.shared.application.cqrs.QueryHandler;

import org.springframework.data.domain.Page;

public interface ListProductsUseCase extends QueryHandler<ListProductsQuery, Page<ProductResult>> {
}
