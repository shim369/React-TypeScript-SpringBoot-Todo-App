package com.shim.todolist.model;

import java.time.Instant;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;

@Entity
public class Task {
		
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private int id;
	private String title;
	private String url;
	/**
	 * Null for tasks saved before this column existed. Not @CreationTimestamp: that makes the
	 * column NOT NULL, and MySQL then refuses to add it to a table that already has rows.
	 */
	@Column(updatable = false)
	private Instant createdAt;
	/** Id of the account. Null for tasks saved before login existed, until the first account claims them. */
	@JsonIgnore
	private Integer ownerId;
		
	public Task() {
			
	}

	@PrePersist
	void setCreatedAt() {
		createdAt = Instant.now();
	}

	public int getId() {
		return id;
	}

	public void setId(int id) {
		this.id = id;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getUrl() {
		return url;
	}

	public void setUrl(String url) {
		this.url = url;
	}

	public Integer getOwnerId() {
		return ownerId;
	}

	public void setOwnerId(Integer ownerId) {
		this.ownerId = ownerId;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

}
