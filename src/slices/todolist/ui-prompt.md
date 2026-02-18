To build the UI - use this table "public.todo_lists"

Payload example:
{
  "list_id": "list-001",
  "name": "My Shopping List"
}

This is the table definition:
CREATE TABLE IF NOT EXISTS "public"."todo_lists"
(
    list_id TEXT PRIMARY KEY,
    name    TEXT NOT NULL
);

Query API:
GET /api/query/todo-lists          - returns all todo lists
GET /api/query/todo-lists?_id=xxx  - returns a single todo list by list_id
