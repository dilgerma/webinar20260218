import {postgreSQLRawSQLProjection} from '@event-driven-io/emmett-postgresql';
import {sql} from '@event-driven-io/dumbo';
import knex, {Knex} from 'knex';
import {ContextEvents} from '../../events/ContextEvents';

export type TodoListReadModelItem = {
    list_id: string;
    name: string;
};

export type TodoListReadModel = {
    data: TodoListReadModelItem[];
};

export const tableName = 'todo_lists';

export const getKnexInstance = (connectionString: string): Knex => {
    return knex({client: 'pg', connection: connectionString});
};

export const TodoListProjection = postgreSQLRawSQLProjection<ContextEvents>({
    canHandle: ['TodoListCreated'],
    evolve: (event, context) => {
        const {type, data} = event;
        const db = getKnexInstance(context.connection.connectionString);

        switch (type) {
            case 'TodoListCreated':
                return sql(
                    db(tableName)
                        .withSchema('public')
                        .insert({
                            list_id: data.listId,
                            name: data.name,
                        })
                        .onConflict('list_id')
                        .merge({name: data.name})
                        .toQuery()
                );
            default:
                return [];
        }
    },
});
