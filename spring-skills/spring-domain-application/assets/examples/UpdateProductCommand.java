package com.example.app.products.application.command.update;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * @param version
 *            the version the client read before editing
 */
public record UpdateProductCommand(
        UUID id,
        long version,
        String name,
        BigDecimal price
) {
}
