package com.example.app.products.application.port.in;

import java.util.UUID;

import com.example.app.products.application.command.create.CreateProductCommand;

public interface CreateProductUseCase {
    UUID handle(CreateProductCommand command);
}
