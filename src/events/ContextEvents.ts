import type {Event} from '@event-driven-io/emmett';

export type TodoListCreated = Event<'TodoListCreated', {
    listId: string;
    name: string;
}>;

export type ContextEvents =
    | TodoListCreated;
