import { Bot } from "../models/Bot.js";
import { ChatSession } from "../models/ChatSession.js";
import { FileRecord } from "../models/FileRecord.js";
import { runAIChat } from "../services/agentEngine.js";

// Get or create a chat session for a specific bot and user
export async function getOrCreateBotChat(req, res) {
    const bot = await Bot.findOne({
        _id: req.params.botId,
        userId: req.user._id,
    }).lean();
    if (!bot) return res.status(404).json({ error: "Bot Not Found." });

    let session = await ChatSession.findOne({
        userId: req.user._id,
        botId: bot._id,
    }).sort({ updatedAt: -1 });

    if (!session) {
        session = await ChatSession.create({
            userId: req.user._id,
            botId: bot._id,
            messages: [],
        });
    }

    res.json({ bot, session });
}

// Send a chat message to the bot and save the conversation in the chat session
export async function sendChatMessage(req, res) {
    const messageText = req.body.message?.trim();
    if (!messageText)
        return res.status(400).json({ error: "Message Cannot Be Empty." });

    const bot = await Bot.findOne({
        _id: req.params.botId,
        userId: req.user._id,
    });
    if (!bot) return res.status(404).json({ error: "Bot Not Found." });

    let session = await ChatSession.findOne({
        userId: req.user._id,
        botId: bot._id,
    }).sort({ updatedAt: -1 });
    if (!session) {
        session = await ChatSession.create({
            userId: req.user._id,
            botId: bot._id,
            messages: [],
        });
    }

    const turnResult = await runAIChat({
        user: req.user,
        bot,
        chatSession: session,
        userMessage: messageText,
    });

    const reply = {
        role: "assistant",
        content: turnResult.content,
        toolCalls: turnResult.toolCalls || [],
        generatedFiles: turnResult.generatedFiles || [],
        timestamp: new Date(),
    };

    session.messages.push(
        { role: "user", content: messageText, timestamp: new Date() },
        reply
    );
    if (session.messages.length > 100)
        session.messages = session.messages.slice(-100);
    await session.save();

    res.json({ session, reply });
}

// Clear all chat sessions and files associated with a specific bot for the user
export async function clearBotChat(req, res) {
    await Promise.all([
        ChatSession.deleteMany({
            userId: req.user._id,
            botId: req.params.botId,
        }),
        FileRecord.deleteMany({
            userId: req.user._id,
            botId: req.params.botId,
            taskId: null,
        }),
    ]);
    res.json({ ok: true });
}