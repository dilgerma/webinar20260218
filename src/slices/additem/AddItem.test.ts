import {DeciderSpecification} from '@event-driven-io/emmett';
import {AddItemCommand, AddItemInitialState, decide, evolve} from "./AddItemCommand";
import {describe, it} from "node:test";

describe('AddItem Specification', () => {

    const given = DeciderSpecification.for({
        decide,
        evolve,
        initialState: AddItemInitialState
    });

    it('spec: Add Item - successfully adds an item to a list', () => {

        const command: AddItemCommand = {
            type: 'AddItem',
            data: {
                listId: 'list-001',
                itemId: 'item-001',
                title: 'Buy milk',
                description: 'Get 2 liters of whole milk',
            },
        };

        given([])
            .when(command)
            .then([{
                type: 'ItemAdded',
                data: {
                    listId: 'list-001',
                    itemId: 'item-001',
                    title: 'Buy milk',
                    description: 'Get 2 liters of whole milk',
                },
            }]);
    });

    it('spec: Add Item - can only hold 3 items', () => {

        const command: AddItemCommand = {
            type: 'AddItem',
            data: {
                listId: 'list-001',
                itemId: 'item-004',
                title: 'Fourth item',
                description: 'This should fail',
            },
        };

        given([
            {
                type: 'ItemAdded',
                data: {
                    listId: 'list-001',
                    itemId: 'item-001',
                    title: 'First item',
                    description: 'First',
                },
            },
            {
                type: 'ItemAdded',
                data: {
                    listId: 'list-001',
                    itemId: 'item-002',
                    title: 'Second item',
                    description: 'Second',
                },
            },
            {
                type: 'ItemAdded',
                data: {
                    listId: 'list-001',
                    itemId: 'item-003',
                    title: 'Third item',
                    description: 'Third',
                },
            },
        ])
            .when(command)
            .thenThrows(Error, (error: Error) => error.message === 'can_only_hold_3_items');
    });
});
