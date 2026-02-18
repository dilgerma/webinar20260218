import {Request, Response, Router} from 'express';
import {tableName, TodoListReadModel} from './TodoListProjection';
import {WebApiSetup} from '@event-driven-io/emmett-expressjs';
import createClient from '../../supabase/api';
import {readmodel} from '../../core/readmodel';
import {requireUser} from '../../supabase/requireUser';

/**
 * @openapi
 * /api/query/todo-lists:
 *   get:
 *     summary: Query todo lists read model
 *     tags: [TodoList]
 *     parameters:
 *       - in: query
 *         name: _id
 *         schema:
 *           type: string
 *         description: Optional list_id to fetch a single record
 *     responses:
 *       200:
 *         description: List of todo lists
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export const api =
    (): WebApiSetup =>
        (router: Router): void => {
            router.get('/api/query/todo-lists', async (req: Request, res: Response) => {
                try {
                    const principal = await requireUser(req, res, true);
                    if (principal.error) return;

                    const id = req.query._id?.toString();
                    const supabase = createClient();

                    const data =
                        id
                            ? await readmodel(tableName, supabase).findById<TodoListReadModel>('list_id', id)
                            : await readmodel(tableName, supabase).findAll<TodoListReadModel>();

                    const sanitized = JSON.parse(
                        JSON.stringify(data || [], (key, value) =>
                            typeof value === 'bigint' ? value.toString() : value
                        )
                    );

                    return res.status(200).json(sanitized);
                } catch (err) {
                    console.error(err);
                    return res.status(500).json({ok: false, error: 'Server error'});
                }
            });
        };
