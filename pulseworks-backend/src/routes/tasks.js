import { Router } from "express";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { HttpError } from "../middleware/errors.js";
import { createTaskSchema, idSchema, updateTaskSchema } from "../validation.js";

const router = Router();

async function ensureAssigneeExists(assigneeId) {
  if (assigneeId && !(await User.exists({ _id: assigneeId }))) {
    throw new HttpError(400, "Assignee does not exist");
  }
}

router.get("/", async (_req, res) => {
  const tasks = await Task.find().populate("assignee", "name initials color").sort({ createdAt: -1 }).lean();
  res.json({ data: tasks });
});

router.post("/", async (req, res) => {
  const input = createTaskSchema.parse(req.body);
  await ensureAssigneeExists(input.assignee);
  const task = await Task.create(input);
  await task.populate("assignee", "name initials color");
  res.status(201).json({ data: task });
});

router.get("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const task = await Task.findById(id).populate("assignee", "name initials color").lean();
  if (!task) throw new HttpError(404, "Task not found");
  res.json({ data: task });
});

router.patch("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const input = updateTaskSchema.parse(req.body);
  await ensureAssigneeExists(input.assignee);
  const task = await Task.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  }).populate("assignee", "name initials color").lean();
  if (!task) throw new HttpError(404, "Task not found");
  res.json({ data: task });
});

router.delete("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const task = await Task.findByIdAndDelete(id).lean();
  if (!task) throw new HttpError(404, "Task not found");
  res.status(204).end();
});

export default router;
