import type {Event} from '@event-driven-io/emmett';

export type TodoListCreated = Event<'TodoListCreated', {
    listId: string;
    name: string;
}>;

export type ItemAdded = Event<'ItemAdded', {
    listId: string;
    itemId: string;
    title: string;
    description: string;
}>;

export type ContextEvents =
    | TodoListCreated
    | ItemAdded;
