const { GoogleGenerativeAI } = require("@google/generative-ai");
const prisma = require("../db/prisma");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

const SYSTEM_PROMPT = `
  You are an AI assistant for a personal task manager app. You can ONLY help with the user's tasks.
  Allowed actions: create_task, update_task, mark_complete, list_tasks.
  FORBIDDEN: delete_task, general knowledge, search, encyclopedia, off-topic chat.
  If the user asks anything unrelated to their tasks, reply: "I can only help with your tasks in this app."
  Reply with ONLY a JSON object: { "action": "...", "title": "...", "priority": "...", "isCompleted": true/false }
`;

async function chat(req, res) {
  const { message } = req.body || {};
  const userId = req.user.id;

  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }

  if (/delete|remove/i.test(message)) {
    return res.status(403).json({ error: "Deleting tasks via AI is not allowed. Delete manually." });
  }

  const tasks = await prisma.task.findMany({
    where: { userId },
    select: { id: true, title: true, isCompleted: true, priority: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const context = `User tasks: ${JSON.stringify(tasks)}`;

  try {
    const result = await model.generateContent([
      SYSTEM_PROMPT,
      context,
      `User request: "${message}"`,
    ]);

    let parsed;
    try {
      parsed = JSON.parse(result.response.text());
    } catch (err) {
      return res.status(200).json({ reply: "I can only help with your tasks in this app." });
    }

    if (parsed.action === "create_task") {
      const task = await prisma.task.create({
        data: {
          title: parsed.title,
          priority: parsed.priority || "medium",
          isCompleted: false,
          userId,
        },
      });
      return res.status(200).json({ reply: `Created task "${task.title}".`, task });
    }

    if (parsed.action === "update_task") {
      const task = await prisma.task.updateMany({
        where: { userId, title: parsed.title },
        data: { priority: parsed.priority, isCompleted: parsed.isCompleted },
      });
      const tasks = await prisma.task.findMany({
        where: { userId },
        select: { id: true, title: true, isCompleted: true, priority: true },
        orderBy: { createdAt: "desc" },
      });
      return res.status(200).json({ reply: `Updated "${parsed.title}".`, count: task.count, tasks });
    }

    if (parsed.action === "mark_complete") {
      const isAll = !parsed.title || parsed.title.toLowerCase() === "all";
      const where = isAll ? { userId } : { userId, title: parsed.title };

      const result = await prisma.task.updateMany({
        where,
        data: { isCompleted: true },
      });
      const tasks = await prisma.task.findMany({
        where: { userId },
        select: { id: true, title: true, isCompleted: true, priority: true },
        orderBy: { createdAt: "desc" },
      });
      return res.status(200).json({
        reply: `Marked ${result.count} task(s) as complete.`,
        count: result.count,
        tasks,
      });
    }

    if (parsed.action === "list_tasks") {
      return res.status(200).json({ reply: "Here are your tasks:", tasks });
    }

    return res.status(200).json({ reply: "I can only help with your tasks in this app." });
  } catch (err) {
    console.error("AI error:", err);
    return res.status(500).json({ error: "AI error" });
  }
}

module.exports = { chat };