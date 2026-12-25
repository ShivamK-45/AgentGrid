import {Router} from "express";
import {requireAuth} from "../middleware/auth.js";
import { cancelTask, createTask, deleteTask, getDashboardStats, getTask, listTasks, retryTask } from "../controllers/taskController.js";

const taskRouter = Router();

taskRouter.use(requireAuth);

taskRouter.get("/dashboard", getDashboardStats);
taskRouter.get("/", listTasks);
taskRouter.post("/", createTask);
taskRouter.get("/:id", getTask);
taskRouter.post("/:id/cancel", cancelTask);
taskRouter.post("/:id/retry", retryTask);
taskRouter.delete("/:id", deleteTask);

export default taskRouter;