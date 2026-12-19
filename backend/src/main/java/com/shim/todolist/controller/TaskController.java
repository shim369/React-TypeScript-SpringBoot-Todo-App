package com.shim.todolist.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.shim.todolist.model.Task;
import com.shim.todolist.service.TaskService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/task")
public class TaskController {

	private final TaskService taskService;

	public TaskController(TaskService taskService) {
		this.taskService = taskService;
	}

	@PostMapping("/add")
	@ResponseStatus(HttpStatus.CREATED)
	public Task add(@Valid @RequestBody TaskRequest request) {
		return taskService.addTask(request.title().strip(), request.url());
	}

	@GetMapping("/getAll")
	public List<Task> getAllTasks() {
		return taskService.getAllTasks();
	}

	@GetMapping("/get/{id}")
	public Task getTaskById(@PathVariable int id) {
		return taskService.getTaskById(id);
	}

	@PutMapping("/update/{id}")
	public Task updateTask(@PathVariable int id, @Valid @RequestBody TaskRequest request) {
		return taskService.updateTask(id, request.title().strip(), request.url());
	}

	@DeleteMapping("/delete/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteTask(@PathVariable int id) {
		taskService.deleteTask(id);
	}
}
