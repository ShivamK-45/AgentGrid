import { buildContentDisposition } from "../data/assets.js";
import { FileRecord } from "../models/FileRecord.js";
import { deletePrivateFile, readPrivateFile } from "../services/storageService.js";


// List all files and reports for the current user
export async function listFiles(req, res){
    const filter = {userId: req.user._id};
    if(req.query?.format && req.query.format !== "all") filter.format = String(req.query.format).toLowerCase();

    const files = await FileRecord.find(filter).select("-data").sort({createdAt: -1}).limit(200).populate("taskId", "title").populate("botId", "name").lean();

    res.json({files})
}

// Download or preview a saved file by ID
export async function downloadFile(req, res){
    const fileRecord = await FileRecord.findOne({_id: req.params.id, userId: req.user._id});
    if (!fileRecord) return res.status(404).json({error: "File not found."});

    const buffer = await readPrivateFile(fileRecord);
    const inline = req.query?.inline === "1";
    const downloadName = fileRecord.originalName || `file.${fileRecord.format || "text"}`;

    res.set({
        "Content-Type": fileRecord.mimeType || "application/octet-stream",
        "Content-Length": buffer.length,
        "Content-Disposition": buildContentDisposition(downloadName, inline),
        "X-Content-Type-Options": "nosniff",
    }).send(buffer);
}

// Delete a saved file by ID
export async function deleteFile(req, res){
    const fileRecord = await FileRecord.findOne({_id: req.params.id, userId: req.user._id});
    if (!fileRecord) return res.status(404).json({error: "File not found."});
    await deletePrivateFile(fileRecord)
    res.json({ok: true})
}