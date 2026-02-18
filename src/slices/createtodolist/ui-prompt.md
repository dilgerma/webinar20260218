# Create Todo List - UI Prompt

To build the UI for creating a todo list, use this endpoint:

**Endpoint:** `POST /api/createtodolist/{id}`

## Payload Example

```json
{
  "listId": "123e4567-e89b-12d3-a456-426614174000",
  "name": "My Shopping List"
}
```

## Headers

```
Content-Type: application/json
Authorization: Bearer <jwt-token>
```

## Response (Success)

```json
{
  "ok": true,
  "next_expected_stream_version": "1",
  "last_event_global_position": "1"
}
```

## Response (Error)

```json
{
  "ok": false,
  "error": "Server error"
}
```

## Field Descriptions

| Field   | Type   | Required | Description                           |
|---------|--------|----------|---------------------------------------|
| listId  | string | yes      | Unique identifier for the todo list   |
| name    | string | yes      | Human-readable name of the todo list  |

## Example API Call (curl)

```bash
curl -X POST http://localhost:3000/api/createtodolist/my-stream-id \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-jwt-token>" \
  -d '{
    "listId": "123e4567-e89b-12d3-a456-426614174000",
    "name": "My Shopping List"
  }'
```
