const { GoogleGenerativeAI } = require("@google/generative-ai");
const prisma = require("../db/prisma");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

const ALLOWED_ACTIONS = ["create_task", "update_task", "mark_complete", "mark_incomplete", "list_tasks", "off_topic"];
const MAX_TITLE_LENGTH = 255;
const MAX_CONTEXT_TASKS = 50;

// AI helped create system prompt
const SYSTEM_PROMPT = `
  You are an AI assistant for a personal task manager app. You can ONLY help with the user's tasks.
  Allowed actions: create_task, update_task, mark_complete, list_tasks.
  FORBIDDEN: delete_task, general knowledge, search, encyclopedia, off-topic chat.

  RULES:
  1. Reply with ONLY valid raw JSON. No markdown, no code blocks, no backticks, no explanation text.
  2. Never reply with plain English sentences.
  3. Required fields per action:
     - create_task: {"action":"create_task","title":"<string>","priority":"<low|medium|high>"}
     - update_task: {"action":"update_task","title":"<string>","priority":"<low|medium|high>","isCompleted":<boolean>}
     - mark_complete: {"action":"mark_complete","title":"<string or \"all\">"}
     - mark_incomplete: {"action":"mark_incomplete","title":"<string or \"all\">"}
     - list_tasks: {"action":"list_tasks"}
  4. For "mark all tasks done" or "mark everything complete", use title: "all".
  5. For "mark all tasks incomplete" or "mark everything incomplete", use action: "mark_incomplete", title: "all".
  6. If the user asks anything unrelated to their tasks (e.g. "who was first president of america"), return: {"action":"off_topic"}
`;

function sanitizeInput(str) {
  // AI helped create regex
  // Escape quotes/backslashes
  return String(str).replace(/[\\"']/g, "\\$&").slice(0, 500);
}

function validateParsed(parsed) {
  if (!parsed || typeof parsed !== "object") return false;
  return ALLOWED_ACTIONS.includes(parsed.action);
}

async function chat(req, res) {
  if (!req.user || !req.user.id) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { message } = req.body || {};
  const userId = req.user.id;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Message is required" });
  }

  if (/delete|remove/i.test(message)) {
    return res.status(403).json({ error: "Deleting tasks via AI is not allowed. Delete manually." });
  }

  try {
    const tasks = await prisma.task.findMany({
      where: { userId },
      select: { id: true, title: true, isCompleted: true, priority: true },
      orderBy: { createdAt: "desc" },
      take: MAX_CONTEXT_TASKS,
    });

    const safeMessage = sanitizeInput(message);
    const context = `User tasks: ${JSON.stringify(tasks)}`;

    const result = await model.generateContent([
      SYSTEM_PROMPT,
      context,
      `User request: "${safeMessage}"`,
    ]);

    let parsed;
    try {
      const text = result.response.text();
      parsed = JSON.parse(text);
    } catch (err) {
      console.error("AI JSON parse error:", err);
      return res.status(200).json({ reply: result.response.text() });
    }

    if (!validateParsed(parsed)) {
      console.warn("AI validation failed:", parsed);
      return res.status(500).json({ error: "Invalid AI response structure" });
    }

    if (parsed.action === "create_task") {
      if (!parsed.title || !parsed.title.trim()) {
        return res.status(400).json({ error: "Title is required for create_task" });
      }
      if (parsed.title.trim().length > MAX_TITLE_LENGTH) {
        return res.status(400).json({ error: "Title too long" });
      }
      const task = await prisma.task.create({
        data: {
          title: parsed.title.trim(),
          priority: parsed.priority || "medium",
          isCompleted: false,
          userId,
        },
      });
      return res.status(200).json({ reply: `Created task "${task.title}".`, task });
    }

    if (parsed.action === "update_task") {
      if (!parsed.title || !parsed.title.trim()) {
        return res.status(400).json({ error: "Title is required for update_task" });
      }
      const data = {};
      if (parsed.priority !== undefined) data.priority = parsed.priority;
      if (parsed.isCompleted !== undefined) data.isCompleted = parsed.isCompleted;
      if (Object.keys(data).length === 0) {
        return res.status(400).json({ error: "No valid fields to update" });
      }

      const updated = await prisma.task.updateMany({
        where: { userId, title: parsed.title.trim() },
        data,
      });
      const updatedTasks = await prisma.task.findMany({
        where: { userId },
        select: { id: true, title: true, isCompleted: true, priority: true },
        orderBy: { createdAt: "desc" },
      });
      return res.status(200).json({ reply: `Updated "${parsed.title}".`, count: updated.count, tasks: updatedTasks });
    }

    if (parsed.action === "mark_complete") {
      const isAll = !parsed.title || parsed.title.toLowerCase() === "all";
      const where = isAll ? { userId } : { userId, title: parsed.title?.trim() };

      const updateResult = await prisma.task.updateMany({
        where,
        data: { isCompleted: true },
      });
      const tasks = await prisma.task.findMany({
        where: { userId },
        select: { id: true, title: true, isCompleted: true, priority: true },
        orderBy: { createdAt: "desc" },
      });
      return res.status(200).json({
        reply: `Marked ${updateResult.count} task(s) as complete.`,
        count: updateResult.count,
        tasks,
      });
    }

    if (parsed.action === "mark_incomplete") {
      const isAll = !parsed.title || parsed.title.toLowerCase() === "all";
      const where = isAll ? { userId } : { userId, title: parsed.title?.trim() };

      const updateResult = await prisma.task.updateMany({
        where,
        data: { isCompleted: false },
      });
      const tasks = await prisma.task.findMany({
        where: { userId },
        select: { id: true, title: true, isCompleted: true, priority: true },
        orderBy: { createdAt: "desc" },
      });
      return res.status(200).json({
        reply: `Marked ${updateResult.count} task(s) as incomplete.`,
        count: updateResult.count,
        tasks,
      });
    }

    if (parsed.action === "list_tasks") {
      return res.status(200).json({ reply: "Here are your tasks:", tasks });
    }

    if (parsed.action === "off_topic") {
      return res.status(200).json({ reply: "I can only help with your tasks in this app." });
    }

    return res.status(200).json({ reply: "I can only help with your tasks in this app." });
  } catch (err) {
    return res.status(500).json({ error: "AI error" });
  }
}

module.exports = { chat };