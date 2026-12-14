import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Папка public как корень статических файлов
app.use(express.static(path.join(__dirname, "public")));

// Загружаем справочник один раз при старте сервера
const faq = JSON.parse(
    fs.readFileSync(path.join(__dirname, "public", "army_faq.json"), "utf8")
);

const SUPPORTED = ["kz", "ru", "en"];

const FALLBACK = {
    kz: "Кешіріңіз, мен әлі қалай жауап беруді білмеймін. Нақты жағдай бойынша заңгерге жүгініңіз.",
    ru: "Извините, я пока не знаю, как ответить на это. По вашей ситуации лучше обратиться к юристу.",
    en: "Sorry, I don't know how to answer that yet. For your specific situation, please consult a lawyer."
};

// Многие пишут по-казахски без специальных букв ("аскер" вместо "әскер").
// Поэтому перед сравнением приводим и вопрос, и ключевые слова к одному виду.
const KAZAKH_TO_PLAIN = {
    "ә": "а", "ғ": "г", "қ": "к", "ң": "н",
    "ө": "о", "ұ": "у", "ү": "у", "һ": "х", "і": "и"
};

function normalize(text) {
    return text
        .toLowerCase()
        .replace(/[әғқңөұүһі]/g, ch => KAZAKH_TO_PLAIN[ch])
        .replace(/\s+/g, " ")
        .trim();
}

// Частые русские служебные слова: по ним отличаем русский текст
// от казахского, набранного без специальных букв.
const RUSSIAN_WORDS = new Set([
    "как", "что", "где", "когда", "можно", "ли", "на", "в", "во", "для", "не",
    "я", "мне", "меня", "это", "по", "и", "или", "если", "сколько", "нужно", "ли"
]);

// Определяем язык сообщения. Если ничего не ясно, берем язык, выбранный в меню.
function detectLanguage(text, selected) {
    if (/[әіңғүұөқһ]/i.test(text)) return "kz";
    if (/[а-яё]/i.test(text)) {
        const words = text.toLowerCase().match(/[а-яё]+/g) || [];
        if (words.some(w => RUSSIAN_WORDS.has(w))) return "ru";
        return selected === "en" ? "ru" : selected;
    }
    if (/[a-z]/i.test(text)) return "en";
    return selected;
}

// Ищем лучший ответ: у каждой записи считаем баллы за совпавшие ключевые слова.
// Длинное совпадение ("кейінге қалдыр") весит больше короткого ("әскер").
// Общая тема (priority: "low") выбирается, только если конкретная не подошла.
function findAnswer(message) {
    const text = normalize(message);
    let best = null;
    let bestScore = 0;

    for (const item of faq) {
        let score = 0;
        for (const keyword of item.keywords) {
            const key = normalize(keyword);
            if (key && text.includes(key)) score += key.length;
        }
        if (item.priority === "low") score = score / 100;
        if (score > bestScore) {
            bestScore = score;
            best = item;
        }
    }
    return best;
}

app.post("/chat", (req, res) => {
    const { message, language } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ error: "Message is required" });
    }

    const selected = SUPPORTED.includes(language) ? language : "kz";
    const lang = detectLanguage(message, selected);
    const item = findAnswer(message);

    // Историю переписки не храним: вопросы о законе могут быть личными.
    const reply = item ? (item.answer[lang] || item.answer.ru) : FALLBACK[lang];
    res.json({ reply, language: lang });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Qoryqpa server running on http://localhost:${PORT}`);
});
