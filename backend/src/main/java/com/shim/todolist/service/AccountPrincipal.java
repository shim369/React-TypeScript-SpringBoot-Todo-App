package com.shim.todolist.service;

import java.util.List;

import org.springframework.security.core.userdetails.User;

/** The logged-in account. */
public class AccountPrincipal extends User {

	private static final long serialVersionUID = 1L;

	private final int id;

	public AccountPrincipal(int id, String username, String passwordHash, boolean locked) {
		super(username, passwordHash, true, true, true, !locked, List.of());
		this.id = id;
	}

	public int id() {
		return id;
	}
}
