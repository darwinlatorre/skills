package com.example.app.identity.application.port.out;

import java.util.Optional;

import com.example.app.identity.application.query.result.User;

public interface UserPort {
    Optional<User> current();
}
