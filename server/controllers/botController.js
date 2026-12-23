import { Bot } from "../models/Bot.js";
import { ChatSession } from "../models/ChatSession.js";


// List all bots belonging to the current user
export async function listBots(req, res){
    res.json({bots: await Bot.find({userId: req.user._id}).sort({createdAt: -1}).lean()})
}

// Get a single bot by ID for the current user
export async function getBot(req, res){
    const bot = await Bot.findOne({_id: req.params.id, userId: req.user._id}).lean();
    if(!bot) return res.status(404).json({error: "Bot not found."});
    res.json({bot});
}

// Create a new bot with the given settings
export async function createBot(req, res){

    const {userId, ...body} = req.body;
    const bot = await Bot.create({userId: req.user._id, ...body});
    res.json({bot});
}

// Delete a bot and its chat history
export async function deleteBot(req, res){

    await ChatSession.deleteMany({botId: req.params.id, userId: req.user._id})
    
    const deleted = await Bot.findOneAndDelete({_id: req.params.id, userId: req.user._id});
    if(!deleted) return res.status(404).json({error: "Bot not found."});
    
    res.json({ok: true});
}