import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { getOrCreateBotChat, sendChatMessage, clearBotChat } from "../controllers/chatController.js";

const chatRouter = Router();

chatRouter.use(requireAuth);

chatRouter.get("/:botId", getOrCreateBotChat);
chatRouter.post("/:botId/messages", sendChatMessage);
chatRouter.delete("/:botId", clearBotChat);

export default chatRouter;