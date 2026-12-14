import Task from "../models/Task.js";

// 1. The MENU of tools we show the AI
// (name + what it does + what information it needs)
export const tools = [
  {
    type: "function",
    function: {
      name: "create_task",
      description: "Create a new task for the user",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "Short task title" },
          priority: { type: "string", enum: ["low", "medium", "high"] },
          dueDate: { type: "string", description: "Due date in YYYY-MM-DD format" },
        },
        required: ["title"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_tasks",
      description: "Get the user's tasks, optionally filtered by status",
      parameters: {
        type: "object",
        properties: {
          status: { type: "string", enum: ["todo", "in-progress", "done"] },
        },
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "complete_task",
      description: "Mark one of the user's tasks as done, found by its title",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string", description: "The title of the task to complete" },
        },
        required: ["title"],
      },
    },
  },
];

// Makes text safe to use in a search (stops special characters breaking it)
const escapeText = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// 2. The code that actually RUNS each tool
export const runTool = async (name, args, userId) => {
  if (name === "create_task") {
    const task = await Task.create({
      user: userId,
      title: args.title,
      priority: args.priority,
      dueDate: args.dueDate,
    });
    return { success: true, task: { title: task.title, priority: task.priority, dueDate: task.dueDate } };
  }

  if (name === "list_tasks") {
    const filter = { user: userId };
    if (args.status) filter.status = args.status;

    const tasks = await Task.find(filter).sort({ createdAt: -1 }).limit(20);
    return {
      tasks: tasks.map((t) => ({
        title: t.title,
        status: t.status,
        priority: t.priority,
        dueDate: t.dueDate,
      })),
    };
  }

  if (name === "complete_task") {
    const task = await Task.findOneAndUpdate(
      { user: userId, title: { $regex: escapeText(args.title), $options: "i" } }, // "i" = ignore capitals
      { status: "done" },
      { returnDocument: "after" }
    );
    if (!task) return { success: false, message: "No task found with that title" };
    return { success: true, task: { title: task.title, status: task.status } };
  }

  return { error: "Unknown tool" };
};