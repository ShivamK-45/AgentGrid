import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { deleteFile, downloadFile, listFiles } from "../controllers/fileController.js";


const fileRouter = Router();

fileRouter.use(requireAuth);

fileRouter.get('/', listFiles)
fileRouter.get('/:id/download', downloadFile);
fileRouter.delete('/:id', deleteFile);

export default fileRouter;