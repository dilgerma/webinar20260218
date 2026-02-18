import {DeciderSpecification} from '@event-driven-io/emmett';
import {CreateTodoListCommand, CreateTodoListInitialState, decide, evolve} from "./CreateTodoListCommand";
import {describe, it} from "node:test";

describe('CreateTodoList Specification', () => {

    const given = DeciderSpecification.for({
        decide,
        evolve,
        initialState: CreateTodoListInitialState
    });

    it('spec: Create Todo List - successfully creates a new todo list', () => {

        const command: CreateTodoListCommand = {
            type: 'CreateTodoList',
            data: {
                listId: 'list-001',
                name: 'My Shopping List',
            },
        };

        given([])
            .when(command)
            .then([{
                type: 'TodoListCreated',
                data: {
                    listId: 'list-001',
                    name: 'My Shopping List',
                },
            }]);
    });

    it('spec: Create Todo List - creates list with different name', () => {

        const command: CreateTodoListCommand = {
            type: 'CreateTodoList',
            data: {
                listId: 'list-002',
                name: 'Work Tasks',
            },
        };

        given([])
            .when(command)
            .then([{
                type: 'TodoListCreated',
                data: {
                    listId: 'list-002',
                    name: 'Work Tasks',
                },
            }]);
    });
});
