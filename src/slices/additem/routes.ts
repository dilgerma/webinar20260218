import {Request, Response, Router} from 'express';
import {AddItemCommand, handleAddItem} from './AddItemCommand';
import {requireUser} from "../../supabase/requireUser";
import {WebApiSetup} from "@event-driven-io/emmett-expressjs";
import {assertNotEmpty} from "../../util/assertions";

export type AddItemRequestPayload = {
    listId?: string;
    itemId?: string;
    title?: string;
    description?: string;
};

export type AddItemRequest = Request<
    Partial<{ id: string }>,
    unknown,
    Partial<AddItemRequestPayload>
>;

const errorMapping = (error: string): string => {
    switch (error) {
        case "can_only_hold_3_items":
            return "Todo list can only hold 3 items.";
        default:
            return "An error occurred.";
    }
};

/**
 * @openapi
 * /api/additem/{id}:
 *   post:
 *     summary: Add an item to a Todo List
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
 *               - itemId
 *               - title
 *               - description
 *             properties:
 *               listId:
 *                 type: string
 *                 description: Unique identifier for the todo list
 *               itemId:
 *                 type: string
 *                 description: Unique identifier for the item
 *               title:
 *                 type: string
 *                 description: Title of the item
 *               description:
 *                 type: string
 *                 description: Description of the item
 *     responses:
 *       200:
 *         description: Item added successfully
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
            router.post('/api/additem/:id', async (req: AddItemRequest, res: Response) => {
                const principal = await requireUser(req, res, false);
                if (principal.error) {
                    return res.status(401).json(principal);
                }

                try {
                    const command: AddItemCommand = {
                        data: {
                            listId: assertNotEmpty(req.body.listId),
                            itemId: assertNotEmpty(req.body.itemId),
                            title: assertNotEmpty(req.body.title),
                            description: assertNotEmpty(req.body.description),
                        },
                        type: "AddItem"
                    };

                    if (!req.params.id) throw "no id provided";

                    const result = await handleAddItem(assertNotEmpty(req.params.id), command);

                    return res.status(200).json({
                        ok: true,
                        next_expected_stream_version: result.nextExpectedStreamVersion?.toString(),
                        last_event_global_position: result.lastEventGlobalPosition?.toString()
                    });
                } catch (err: any) {
                    console.error(err);
                    return res.status(500).json({ok: false, error: errorMapping(err instanceof Error ? err.message : err.error)});
                }
            });
        };
