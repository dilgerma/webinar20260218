# UI Prompt: Add Item

To build the UI - use this endpoint: `POST /api/additem/:id`

Payload example:
```json
{
  "listId": "list-001",
  "itemId": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy milk",
  "description": "Get 2 liters of whole milk"
}
```

The `:id` path parameter is the aggregate/stream ID (same as listId).

Make sure to put endpoints into the api.ts and follow the rules:
- Provide all headers (Content-Type: application/json, Authorization: Bearer <token>)
- Note: A todo list can only hold a maximum of 3 items
- Use Bulma CSS for styling
