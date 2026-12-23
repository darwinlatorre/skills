package com.example.app.shared.application.cqrs;

/** Handles one command that changes data; use Void when it has no result. */
public interface CommandHandler<C, R> {
    R handle(C command);
}
