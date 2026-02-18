import {Request, Response, Router} from 'express';
import {CreateTodoListCommand, handleCreateTodoList} from './CreateTodoListCommand';
import {requireUser} from "../../supabase/requireUser";
import {WebApiSetup} from "@event-driven-io/emmett-expressjs";
import {assertNotEmpty} from "../../util/assertions";

export type CreateTodoListRequestPayload = {
    listId?: string;
    name?: string;
};

export type CreateTodoListRequest = Request<
    Partial<{ id: string }>,
    unknown,
    Partial<CreateTodoListRequestPayload>
>;

/**
 * @openapi
 * /api/createtodolist/{id}:
 *   post:
 *     summary: Create a new Todo List
 *     tags: [TodoList]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The stream/aggregate ID for the todo list
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - listId
 *               - name
 *             properties:
 *               listId:
 *                 type: string
 *                 description: Unique identifier for the todo list
 *               name:
 *                 type: string
 *                 description: Name of the todo list
 *     responses:
 *       200:
 *         description: Todo list created successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
export const api =
    (
        // external dependencies
    ): WebApiSetup =>
        (router: Router): void => {
            router.post('/api/createtodolist/:id', async (req: CreateTodoListRequest, res: Response) => {
                const principal = await requireUser(req, res, false);
                if (principal.error) {
                    return res.status(401).json(principal);
                }

                try {
                    const command: CreateTodoListCommand = {
                        data: {
                            listId: assertNotEmpty(req.body.listId),
                            name: assertNotEmpty(req.body.name),
                        },
                        type: "CreateTodoList"
                    };

                    if (!req.params.id) throw "no id provided";

                    const result = await handleCreateTodoList(assertNotEmpty(req.params.id), command);

                    return res.status(200).json({
                        ok: true,
                        next_expected_stream_version: result.nextExpectedStreamVersion?.toString(),
                        last_event_global_position: result.lastEventGlobalPosition?.toString()
                    });
                } catch (err) {
                    console.error(err);
                    return res.status(500).json({ok: false, error: 'Server error'});
                }
            });
        };
