package com.shim.todolist.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Account {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private int id;
	/** Always lower case */
	@Column(nullable = false, unique = true, length = 30)
	private String username;
	@Column(nullable = false)
	private String passwordHash;

	protected Account() {
	}

	public Account(String username, String passwordHash) {
		this.username = username;
		this.passwordHash = passwordHash;
	}

	public int getId() {
		return id;
	}

	public String getUsername() {
		return username;
	}

	public String getPasswordHash() {
		return passwordHash;
	}
}
