import type {Command} from '@event-driven-io/emmett';
import {CommandHandler} from '@event-driven-io/emmett';
import {ContextEvents} from "../../events/ContextEvents";
import {findEventstore} from "../../common/loadPostgresEventstore";

export type AddItemCommand = Command<'AddItem', {
    listId: string;
    itemId: string;
    title: string;
    description: string;
}>;

export type AddItemState = {
    itemCount: number;
};

export const AddItemInitialState = (): AddItemState => ({
    itemCount: 0,
});

export const evolve = (
    state: AddItemState,
    event: ContextEvents,
): AddItemState => {
    const {type} = event;

    switch (type) {
        case "ItemAdded":
            return {...state, itemCount: state.itemCount + 1};
        default:
            return state;
    }
};

export const decide = (
    command: AddItemCommand,
    state: AddItemState,
): ContextEvents[] => {
    if (state.itemCount >= 3) {
        throw new Error("can_only_hold_3_items");
    }

    return [{
        type: 'ItemAdded',
        data: {
            listId: command.data.listId,
            itemId: command.data.itemId,
            title: command.data.title,
            description: command.data.description,
        },
    }];
};

const AddItemCommandHandler = CommandHandler<AddItemState, ContextEvents>({
    evolve,
    initialState: AddItemInitialState
});

export const handleAddItem = async (id: string, command: AddItemCommand) => {
    const eventStore = await findEventstore();
    const result = await AddItemCommandHandler(eventStore, id, (state: AddItemState) => decide(command, state));
    return {
        nextExpectedStreamVersion: result.nextExpectedStreamVersion,
        lastEventGlobalPosition: result.lastEventGlobalPosition
    };
};
