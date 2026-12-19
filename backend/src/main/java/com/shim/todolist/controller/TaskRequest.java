package com.shim.todolist.controller;

import org.hibernate.validator.constraints.URL;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** The only fields a client may set. The id always comes from the path or the database. */
public record TaskRequest(
		@NotBlank @Size(max = 255) String title,
		// http(s) only: the URL is rendered as a link, so "javascript:" must never be stored
		@NotBlank @Size(max = 255) @URL @Pattern(regexp = "(?i)https?://\\S+") String url) {
}
