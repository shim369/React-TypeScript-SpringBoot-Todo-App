package com.shim.todolist.service;

import java.util.List;

import com.shim.todolist.model.Task;

/** Every method only sees the tasks of the given owner. */
public interface TaskService {
	Task addTask(int ownerId, String title, String url);
	List<Task> getAllTasks(int ownerId);
	Task getTaskById(int ownerId, int id);
	Task updateTask(int ownerId, int id, String title, String url);
	void deleteTask(int ownerId, int id);
}
