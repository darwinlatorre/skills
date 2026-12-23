package com.example.app.products.application.port.in;

import java.util.UUID;

import com.example.app.products.application.command.create.CreateProductCommand;
import com.example.app.shared.application.cqrs.CommandHandler;

public interface CreateProductUseCase extends CommandHandler<CreateProductCommand, UUID> {
}
