package com.shim.todolist.service;

import java.util.List;

import com.shim.todolist.model.Task;

public interface TaskService {
	Task addTask(String title, String url);
	List<Task> getAllTasks();
	Task getTaskById(int id);
	Task updateTask(int id, String title, String url);
	void deleteTask(int id);
}
