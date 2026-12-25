import express from 'express';
import cors from "cors";
import cookieParser from "cookie-parser";
import "dotenv/config";
import { errorHandler } from "./data/assets.js";
import {connectDB} from "./config/db.js";
import authRouter from './routes/authRoutes.js';
import botRouter from './routes/botRoutes.js';
import fileRouter from './routes/fileRoutes.js';
import taskRouter from './routes/taskRoutes.js';
import chatRouter from './routes/chatRoutes.js';

const app = express();

app.use(cors({origin: process.env.CLIENT_URL, credentials: true}));
app.use(cookieParser());
app.use(express.json());

app.get("/", (req, res) => res.send("Server is Live"));
app.use("/api/auth", authRouter);
app.use("/api/bots", botRouter);
app.use("/api/files", fileRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/chat", chatRouter);

app.use(errorHandler)

connectDB();

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
})