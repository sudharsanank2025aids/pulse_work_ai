import { Router } from "express";
import Task from "../models/Task.js";
import User from "../models/User.js";
import { HttpError } from "../middleware/errors.js";
import { createUserSchema, idSchema, updateUserSchema } from "../validation.js";

const router = Router();

router.get("/", async (_req, res) => {
  const users = await User.find().sort({ name: 1 }).lean();
  res.json({ data: users });
});

router.post("/", async (req, res) => {
  const input = createUserSchema.parse(req.body);
  const user = await User.create(input);
  res.status(201).json({ data: user });
});

router.get("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const user = await User.findById(id).lean();
  if (!user) throw new HttpError(404, "User not found");
  res.json({ data: user });
});

router.patch("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const input = updateUserSchema.parse(req.body);
  const user = await User.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  }).lean();
  if (!user) throw new HttpError(404, "User not found");
  res.json({ data: user });
});

router.delete("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  if (await Task.exists({ assignee: id })) {
    throw new HttpError(409, "Reassign or delete this user's tasks before deleting the user");
  }
  const user = await User.findByIdAndDelete(id).lean();
  if (!user) throw new HttpError(404, "User not found");
  res.status(204).end();
});

export default router;
