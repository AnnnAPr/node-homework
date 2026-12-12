const express = require("express");
const {
  register,
  logon,
  logoff,
  show,
} = require("../controllers/userController");
const { userSchema } = require("../validation/userSchema");
const jwtMiddleware = require("../middleware/jwtMiddleware");
const router = express.Router();

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: Register user
 *     parameters:
 *       - in: header
 *         name: X-Recaptcha-Test
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string, example: "Lala" }
 *               email: { type: string, example: "lala@example.com" }
 *               password: { type: string, example: "password123Q23!" }
 *     responses:
 *       201: { description: Created }
 *       400: { description: Validation or bot failure }
 */
router.post("/register", register);

/**
 * @swagger
 * /api/users/logon:
 *   post:
 *     summary: Logon
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string, example: "user@example.com" }
 *               password: { type: string, example: "password123" }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 name: { type: string }
 *                 email: { type: string }
 *                 csrfToken: { type: string }
 *       401:
 *         description: Invalid credentials
 */
router.post("/logon", logon);

/**
 * @swagger
 * /api/users/logoff:
 *   post:
 *     summary: Log off user
 *     description: Clears the JWT cookie and logs the user out
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Successfully logged off
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Logged off successfully"
 *       401:
 *         description: Unauthorized - invalid or missing token
 *       500:
 *         description: Server error
 */
router.post("/logoff", jwtMiddleware, logoff);

/**
 * @swagger
 * /api/users/show/{id}:
 *   get:
 *     summary: Get user profile and their incompleted tasks
 *     description: Returns user information and their incompleted tasks (max 5). User can only access their own profile.
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     responses:
 *       200:
 *         description: User profile with tasks
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 1
 *                 name:
 *                   type: string
 *                   example: "user3"
 *                 email:
 *                   type: string
 *                   example: "user3@test.com"
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-01-15T10:30:00.000Z"
 *                 Task:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: "Complete your profile"
 *                       priority:
 *                         type: string
 *                         enum: [low, medium, high]
 *                         example: "medium"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-01-15T10:30:00.000Z"
 *       400:
 *         description: Invalid user ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid user ID"
 *       401:
 *         description: Unauthorized - invalid or missing token
 *       403:
 *         description: Forbidden - cannot access other user's profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Forbidden"
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not found"
 *       500:
 *         description: Server error
 */
router.get("/show/:id", jwtMiddleware, show);

module.exports = router;
