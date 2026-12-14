// Необязательный сервер: нужен, только если хочется запускать Qoryqpa
// локально (npm start) или отдавать ответы через API /chat.
// Сайт на GitHub Pages работает и без него: логика бота лежит в docs/bot.js.
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { getReply, KNOWLEDGE_FILES } from "./docs/bot.js";

const app = express();
app.use(express.json());

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_DIR = path.join(__dirname, "docs");

app.use(express.static(SITE_DIR));

// Загружаем все файлы базы знаний один раз при старте
const faq = KNOWLEDGE_FILES.flatMap(file =>
    JSON.parse(fs.readFileSync(path.join(SITE_DIR, file), "utf8"))
);

app.post("/chat", (req, res) => {
    const { message, language } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Message is required" });
    }
    // Историю переписки не храним: вопросы о законе могут быть личными.
    res.json(getReply(message, language, faq));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Qoryqpa server running on http://localhost:${PORT}`);
});
