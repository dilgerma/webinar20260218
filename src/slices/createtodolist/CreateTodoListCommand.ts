import type {Command} from '@event-driven-io/emmett';
import {CommandHandler} from '@event-driven-io/emmett';
import {ContextEvents} from "../../events/ContextEvents";
import {findEventstore} from "../../common/loadPostgresEventstore";

export type CreateTodoListCommand = Command<'CreateTodoList', {
    listId: string;
    name: string;
}>;

export type CreateTodoListState = {};

export const CreateTodoListInitialState = (): CreateTodoListState => ({});

export const evolve = (
    state: CreateTodoListState,
    event: ContextEvents,
): CreateTodoListState => {
    const {type} = event;

    switch (type) {
        case "TodoListCreated":
            return state;
        default:
            return state;
    }
};

export const decide = (
    command: CreateTodoListCommand,
    state: CreateTodoListState,
): ContextEvents[] => {
    return [{
        type: 'TodoListCreated',
        data: {
            listId: command.data.listId,
            name: command.data.name,
        },
    }];
};

const CreateTodoListCommandHandler = CommandHandler<CreateTodoListState, ContextEvents>({
    evolve,
    initialState: CreateTodoListInitialState
});

export const handleCreateTodoList = async (id: string, command: CreateTodoListCommand) => {
    const eventStore = await findEventstore();
    const result = await CreateTodoListCommandHandler(eventStore, id, (state: CreateTodoListState) => decide(command, state));
    return {
        nextExpectedStreamVersion: result.nextExpectedStreamVersion,
        lastEventGlobalPosition: result.lastEventGlobalPosition
    };
};
