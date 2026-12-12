const express = require("express");
const {
  create,
  index,
  show,
  update,
  deleteTask,
  bulkCreate,
} = require("../controllers/taskController");

const router = express.Router();

router.post("/", create);
router.get("/", index);
router.post("/bulk", bulkCreate);
router.get("/:id", show);
router.patch("/:id", update);

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Delete task
 *     security: [ { cookieAuth: [] } ]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: header
 *         name: X-CSRF-TOKEN
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task deleted }
 *       400: { description: Invalid ID }
 *       404: { description: Task not found }
 */
router.delete("/:id", deleteTask);

module.exports = router;
