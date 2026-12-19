package com.shim.todolist.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.shim.todolist.model.Task;
import com.shim.todolist.repository.TaskRepository;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TaskControllerTests {

	private static final String VALID = """
			{"title":"Read the docs","url":"https://spring.io/guides"}""";

	@Autowired
	private MockMvc mvc;
	@Autowired
	private TaskRepository repository;
	@Autowired
	private JdbcTemplate jdbc;

	private int savedId;

	@BeforeEach
	void setUp() {
		repository.deleteAll();
		Task task = new Task();
		task.setTitle("Saved");
		task.setUrl("https://example.com");
		savedId = repository.save(task).getId();
	}

	@Test
	void addReturnsTheCreatedTask() throws Exception {
		mvc.perform(post("/task/add").contentType(MediaType.APPLICATION_JSON).content(VALID))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.id").isNumber())
				.andExpect(jsonPath("$.title").value("Read the docs"))
				.andExpect(jsonPath("$.createdAt").isString());
	}

	@Test
	void addCannotOverwriteAnExistingTaskByItsId() throws Exception {
		mvc.perform(post("/task/add").contentType(MediaType.APPLICATION_JSON).content("""
				{"id":%d,"title":"Hijacked","url":"https://example.org"}""".formatted(savedId)));
		assertThat(repository.findById(savedId).orElseThrow().getTitle()).isEqualTo("Saved");
	}

	@ParameterizedTest
	@ValueSource(strings = {
			"""
			{"title":"x","url":"javascript:alert(1)"}""",
			"""
			{"title":"x","url":"data:text/html,x"}""",
			"""
			{"title":" ","url":"https://example.com"}""",
			"""
			{"title":"x"}""",
			"not json" })
	void invalidInputIsRejected(String body) throws Exception {
		mvc.perform(post("/task/add").contentType(MediaType.APPLICATION_JSON).content(body))
				.andExpect(status().isBadRequest());
		mvc.perform(put("/task/update/" + savedId).contentType(MediaType.APPLICATION_JSON).content(body))
				.andExpect(status().isBadRequest());
		assertThat(repository.count()).isEqualTo(1);
	}

	@Test
	void tooLongTitleIsRejected() throws Exception {
		mvc.perform(post("/task/add").contentType(MediaType.APPLICATION_JSON).content("""
				{"title":"%s","url":"https://example.com"}""".formatted("a".repeat(256))))
				.andExpect(status().isBadRequest());
	}

	@Test
	void updateAndDelete() throws Exception {
		mvc.perform(put("/task/update/" + savedId).contentType(MediaType.APPLICATION_JSON).content(VALID))
				.andExpect(status().isOk());
		mvc.perform(get("/task/get/" + savedId)).andExpect(jsonPath("$.title").value("Read the docs"));
		mvc.perform(delete("/task/delete/" + savedId)).andExpect(status().isNoContent());
		mvc.perform(get("/task/getAll")).andExpect(jsonPath("$.length()").value(0));
	}

	@Test
	void tasksSavedBeforeCreatedAtExistedAreStillListed() throws Exception {
		repository.deleteAll();
		jdbc.update("insert into task (title, url) values ('Old', 'https://example.com')");
		mvc.perform(get("/task/getAll"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].title").value("Old"))
				.andExpect(jsonPath("$[0].createdAt").isEmpty());
	}

	@Test
	void missingTaskIsNotFound() throws Exception {
		mvc.perform(get("/task/get/999999")).andExpect(status().isNotFound());
		mvc.perform(delete("/task/delete/999999")).andExpect(status().isNotFound());
		mvc.perform(put("/task/update/999999").contentType(MediaType.APPLICATION_JSON).content(VALID))
				.andExpect(status().isNotFound());
	}

	@Test
	void onlyTheFrontendOriginIsAllowed() throws Exception {
		mvc.perform(options("/task/add").header("Origin", "http://localhost:3000")
				.header("Access-Control-Request-Method", "POST")
				.header("Access-Control-Request-Headers", "content-type"))
				.andExpect(status().isOk())
				.andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
		mvc.perform(get("/task/getAll").header("Origin", "https://evil.example"))
				.andExpect(status().isForbidden());
	}

	@Test
	void simpleCrossSiteFormPostIsRejected() throws Exception {
		mvc.perform(post("/task/add").contentType(MediaType.TEXT_PLAIN).content(VALID))
				.andExpect(status().isUnsupportedMediaType());
	}

	@Test
	void responsesCarrySecurityHeadersAndOtherPathsAreClosed() throws Exception {
		mvc.perform(get("/task/getAll"))
				.andExpect(header().string("X-Content-Type-Options", "nosniff"))
				.andExpect(header().string("X-Frame-Options", "DENY"))
				.andExpect(header().exists("Content-Security-Policy"));
		mvc.perform(get("/anything")).andExpect(status().isForbidden());
	}
}
