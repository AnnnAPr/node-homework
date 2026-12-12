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
router.post("/logoff", jwtMiddleware, logoff);
router.get("/show/:id", jwtMiddleware, show);

module.exports = router;
