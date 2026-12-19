export interface TodoInput {
  title: string;
  url: string;
}

export interface Todo extends TodoInput {
  id: number;
  /** ISO 8601. Null for tasks saved before the column existed. */
  createdAt: string | null;
}
