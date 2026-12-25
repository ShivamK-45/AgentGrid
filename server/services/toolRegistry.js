import axios from "axios";
import { z } from "zod";
import dns from "node:dns/promises";
import net from "node:net";

import {buildRequestBody, formatReportContent, sanitizeHttpHeaders, TOOL_TIMEOUT_MS, truncateText, validateUrl} from "../data/assets.js";
import {browserExtractText, browserNavigate, createBrowserSession, performBrowserbaseSearch } from "./browserService.js";
import { savePrivateFile } from "./storageService.js";
import { tool, generateImage } from "ai";
import { getImageModel } from "../config/aiProvider.js";

// Run a browser tool action in a serialized queue to avoid concurrent browser sessions
function runBrowserTool(ctx, action, fn) {
    const run = async () => {
        try {
            if (!ctx.browserSessionPromise) {
                ctx.browserSessionPromise = createBrowserSession()
                    .then((s) => {
                        ctx.browserSession = s;
                        return s;
                    })
                    .catch((err) => {
                        ctx.browserSessionPromise = null;
                        throw err;
                    });
            }
            const session = await ctx.browserSessionPromise;
            const result = await fn(session);
            await ctx.onBrowserActivity?.({
                action,
                url: result.url,
            });
            return result;
        } catch (err) {
            return { error: err.message || "Browser tool failed" };
        }
    };
    const next = (ctx.browserQueue || Promise.resolve()).then(run, run);
    ctx.browserQueue = next;
    return next;
}

// Block internal IP ranges to prevent SSRF attacks
const blocked = new net.BlockList();
for (const [net_, prefix] of [
    ["10.0.0.0", 8],
    ["127.0.0.0", 8],
    ["169.254.0.0", 16],
    ["172.16.0.0", 12],
    ["192.168.0.0", 16],
    ["0.0.0.0", 8],
    ["100.64.0.0", 10],
])
blocked.addSubnet(net_, prefix, "ipv4");
blocked.addSubnet("::1", 128, "ipv6");
blocked.addSubnet("fc00::", 7, "ipv6");
blocked.addSubnet("fe80::", 10, "ipv6");


// Assert that the hostname resolves to a public IP address and not an internal/private IP
async function assertPublicHost(hostname) {
    const host = hostname.replace(/^\[|\]$/g, "");
    const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true });
    for (const { address } of addrs) {
        if (blocked.check(address, net.isIPv6(address) ? "ipv6" : "ipv4"))
            throw new Error("Access to internal address is blocked.");
    }
}

// Execute an HTTP request to an external public API and return the response
async function executeHttpRequest(args, ctx) {
    const method = String(args?.method || "GET").toUpperCase();
    if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) {
        throw new Error(`Unsupported HTTP method: ${method}`);
    }
    // Validate the URL and ensure it is a public host
    const targetUrl = new URL(validateUrl(args.url));
    await assertPublicHost(targetUrl.hostname);

    if (args.queryParams && typeof args.queryParams === "object") {
        for (const [k, v] of Object.entries(args.queryParams)) {
            if (v !== undefined && v !== null) {
                targetUrl.searchParams.set(String(k), String(v));
            }
        }
    }
    
    // Sanitize headers and build request body
    const headers = sanitizeHttpHeaders(args.headers);

    const bodyStr = buildRequestBody(method, args.body, headers);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TOOL_TIMEOUT_MS);
    const abortHandler = () => controller.abort();
    ctx.signal?.addEventListener("abort", abortHandler, { once: true });

    try {
        const response = await axios({
            method,
            url: targetUrl.toString(),
            headers,
            data: bodyStr,
            maxRedirects: 0,
            validateStatus: () => true,
            responseType: "text",
            transformResponse: [(d) => d],
            signal: controller.signal,
        });

        const data = truncateText(response.data, 12000);
        return {
            status: response.status,
            statusText: response.statusText,
            url: targetUrl.toString(),
            data,
        };
    } finally {
        clearTimeout(timeoutId);
        ctx.signal?.removeEventListener("abort", abortHandler);
    }
}

// Generate a downloadable file or report and attach it to the task or chat results
export async function executeGenerateReport({ filename, format, content },ctx,) {
    const { rawFormat, textContent } = formatReportContent(filename,format,content);

    const buffer = Buffer.from(textContent, "utf8");
    const fileRecord = await savePrivateFile({
        userId: ctx.user._id,
        taskId: ctx.taskId || null,
        botId: ctx.bot._id,
        originalName: filename,
        format: rawFormat,
        buffer,
    });

    const fileRef = {
        fileId: fileRecord._id,
        name: fileRecord.originalName,
        format: fileRecord.format,
        size: fileRecord.size,
    };

    ctx.generatedFiles.push(fileRef);
    return fileRef;
}


// Generate an image using OpenRouter multimodal image generation and attach it to the task or chat results
async function executeGenerateImage({ prompt, filename, aspectRatio }, ctx) {
    const { image } = await generateImage({
        model: getImageModel(),
        prompt,
        ...(aspectRatio ? { aspectRatio } : {}),
        abortSignal: ctx.signal,
    });

    const mimeType = image.mediaType || "image/png";
    const ext = mimeType.split("/")[1]?.replace("jpeg", "jpg") || "png";
    const fileRecord = await savePrivateFile({
        userId: ctx.user._id,
        taskId: ctx.taskId || null,
        botId: ctx.bot._id,
        originalName: filename || `image-${Date.now()}.${ext}`,
        format: ext,
        buffer: Buffer.from(image.uint8Array),
        mimeType,
    });

    const fileRef = {
        fileId: fileRecord._id,
        name: fileRecord.originalName,
        format: fileRecord.format,
        size: fileRecord.size,
    };

    ctx.generatedFiles.push(fileRef);
    return fileRef;
}


// Build a set of tools based on the bot's enabled tools and the current context
export function buildBotTools(ctx) {
    const tools = {};
    const enabled = ctx.bot?.enabledTools || {};

    if (enabled.webSearch) {
        const curYear = new Date().getFullYear();
        tools.web_search = tool({
            description: `Search the web for up-to-date, real-time information, articles, companies, or facts using Browserbase search. When searching for current or latest information, always target the current year (${curYear}). Returns titles, snippets, and source URLs.`,
            inputSchema: z.object({
                query: z.string().describe("The search query."),
                maxResults: z
                    .number()
                    .int()
                    .min(1)
                    .max(10)
                    .default(5)
                    .describe("Number of results to return (1-10)."),
            }),
            execute: async ({ query, maxResults }) => {
                return performBrowserbaseSearch({ query, maxResults });
            },
        });
    }

    if (enabled.browserAutomation) {
        tools.browser_navigate = tool({
            description:
                "Open a website URL in Browserbase cloud browser and return its title, readable text content, and discovered links.",
            inputSchema: z.object({
                url: z
                    .string()
                    .describe("Full http:// or https:// URL to open."),
            }),
            execute: ({ url }) =>
                runBrowserTool(ctx, "navigate", (s) => browserNavigate(s, url)),
        });

        tools.browser_extract_text = tool({
            description:
                "Extract readable text content and links from the currently open browser page.",
            inputSchema: z.object({}),
            execute: () =>
                runBrowserTool(ctx, "extract_text", async (s) => {
                    const res = await browserExtractText(s);
                    return {
                        ...res,
                        collectedUrls: (res.links || []).map((l) => l.href),
                    };
                }),
        });
    }

    if (enabled.apiRequests) {
        tools.http_request = tool({
            description:
                "Execute an HTTP API request (GET, POST, PUT, PATCH, DELETE) to an external public API.",
            inputSchema: z.object({
                method: z
                    .enum(["GET", "POST", "PUT", "PATCH", "DELETE"])
                    .default("GET")
                    .describe("HTTP method."),
                url: z
                    .string()
                    .describe("Target public http:// or https:// URL."),
                headers: z
                    .object({})
                    .passthrough()
                    .optional()
                    .describe("Optional HTTP headers as key-value pairs."),
                queryParams: z
                    .object({})
                    .passthrough()
                    .optional()
                    .describe(
                        "Optional URL query parameters as key-value pairs.",
                    ),
                body: z
                    .any()
                    .optional()
                    .describe("Optional request body for POST/PUT/PATCH."),
            }),
            execute: (args) => executeHttpRequest(args, ctx),
        });
    }

    if (enabled.reportGeneration) {
        tools.generate_report = tool({
            description:
                "Generate and save a downloadable file or report with its original extension (e.g. .ts, .js, .py, .csv, .json, .txt, .md, .html) and attach it to the task or chat results.",
            inputSchema: z.object({
                filename: z
                    .string()
                    .describe(
                        "Filename with original extension (e.g. auth.ts, script.py, report.csv, data.json, index.html).",
                    ),
                format: z
                    .string()
                    .optional()
                    .describe(
                        "File extension or format (e.g. ts, js, py, csv, json, txt, md). Inferred from filename if omitted.",
                    ),
                content: z.string().describe("Full file content."),
            }),
            execute: async ({ filename, format, content }) => {
                return executeGenerateReport(
                    { filename, format, content },
                    ctx,
                );
            },
        });
    }

    if (enabled.imageGeneration) {
        tools.generate_image = tool({
            description:
                "Generate an image using OpenRouter multimodal image generation and attach the saved image file to the task or chat results.",
            inputSchema: z.object({
                prompt: z
                    .string()
                    .describe(
                        "Detailed visual description of the image to generate.",
                    ),
                filename: z
                    .string()
                    .optional()
                    .describe(
                        "Optional output filename (e.g. hero-banner.png).",
                    ),
                aspectRatio: z
                    .enum(["1:1", "16:9", "9:16", "4:3", "3:4"])
                    .optional()
                    .describe("Optional image aspect ratio."),
            }),
            execute: async ({ prompt, filename, aspectRatio }) => {
                return executeGenerateImage(
                    { prompt, filename, aspectRatio },
                    ctx,
                );
            },
        });
    }

    return tools;
}