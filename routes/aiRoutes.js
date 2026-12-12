const express = require("express");
const router = express.Router();
const { chat } = require("../controllers/aiController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

/**
 * @swagger
 * /api/ai/chat:
 *   post:
 *     summary: Chat with AI task assistant
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: header
 *         name: X-CSRF-TOKEN
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message: { type: string, example: "List my tasks." }
 *     responses:
 *       200:
 *         description: AI reply
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reply: { type: string }
 *                 task: { type: object }
 *                 count: { type: integer }
 *                 tasks: { type: array, items: { type: object } }
 *       400: { description: Message is required }
 *       401: { description: Unauthorized }
 *       403: { description: Deleting tasks via AI is not allowed }
 *       500: { description: AI error }
 */
router.post("/chat", jwtMiddleware, chat);

module.exports = router;