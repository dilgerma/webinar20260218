import {before, after, describe, it} from 'node:test';
import {PostgreSQLProjectionAssert, PostgreSQLProjectionSpec} from '@event-driven-io/emmett-postgresql';
import {TodoListProjection} from './TodoListProjection';
import {PostgreSqlContainer, StartedPostgreSqlContainer} from '@testcontainers/postgresql';
import {ContextEvents} from '../../events/ContextEvents';
import knex, {Knex} from 'knex';
import assert from 'assert';
import {runFlywayMigrations} from '../../common/testHelpers';

describe('TodoList Specification', () => {
    let postgres: StartedPostgreSqlContainer;
    let connectionString: string;
    let db: Knex;
    let given: PostgreSQLProjectionSpec<ContextEvents>;

    before(async () => {
        postgres = await new PostgreSqlContainer('postgres').start();
        connectionString = postgres.getConnectionUri();
        db = knex({client: 'pg', connection: connectionString});
        await runFlywayMigrations(connectionString);
        given = PostgreSQLProjectionSpec.for({
            projection: TodoListProjection,
            connectionString,
        });
    });

    after(async () => {
        await db?.destroy();
        await postgres?.stop();
    });

    it('spec: TodoList - creates a new todo list when TodoListCreated event is received', async () => {
        const assertReadModel: PostgreSQLProjectionAssert = async ({connectionString: connStr}) => {
            const queryDb = knex({client: 'pg', connection: connStr});
            try {
                const result = await queryDb('todo_lists').withSchema('public').select('*');
                assert.strictEqual(result.length, 1);
                assert.strictEqual(result[0].list_id, 'list-001');
                assert.strictEqual(result[0].name, 'My Shopping List');
            } finally {
                await queryDb.destroy();
            }
        };

        await given([{
            type: 'TodoListCreated',
            data: {listId: 'list-001', name: 'My Shopping List'},
            metadata: {streamName: 'list-001'},
        }])
            .when([])
            .then(assertReadModel);
    });

    it('spec: TodoList - updates todo list name when TodoListCreated event is re-applied (upsert)', async () => {
        const assertReadModel: PostgreSQLProjectionAssert = async ({connectionString: connStr}) => {
            const queryDb = knex({client: 'pg', connection: connStr});
            try {
                const result = await queryDb('todo_lists').withSchema('public').where({list_id: 'list-002'}).select('*');
                assert.strictEqual(result.length, 1);
                assert.strictEqual(result[0].name, 'Work Tasks Updated');
            } finally {
                await queryDb.destroy();
            }
        };

        await given([{
            type: 'TodoListCreated',
            data: {listId: 'list-002', name: 'Work Tasks'},
            metadata: {streamName: 'list-002'},
        }])
            .when([{
                type: 'TodoListCreated',
                data: {listId: 'list-002', name: 'Work Tasks Updated'},
                metadata: {streamName: 'list-002'},
            }])
            .then(assertReadModel);
    });
});
