// Логика чат-бота Qoryqpa.
// Один и тот же файл используют и страница в браузере (chatbot.html),
// и сервер (server.js), поэтому правила поиска живут только здесь.

export const SUPPORTED = ["kz", "ru", "en"];

// Файлы базы знаний: каждый файл — отдельная тема
export const KNOWLEDGE_FILES = ["army_faq.json", "fraud_faq.json"];

export const FALLBACK = {
    kz: "Кешіріңіз, мен әлі қалай жауап беруді білмеймін. Нақты жағдай бойынша заңгерге жүгініңіз: «Заңгерге жүгіну» бетін қараңыз.",
    ru: "Извините, я пока не знаю, как ответить на это. По вашей ситуации лучше обратиться к юристу: см. страницу «Обратиться к юристу».",
    en: "Sorry, I don't know how to answer that yet. For your situation, please consult a lawyer: see the \"Get legal help\" page."
};

// Многие пишут по-казахски без специальных букв ("аскер" вместо "әскер").
// Поэтому перед сравнением приводим и вопрос, и ключевые слова к одному виду.
const KAZAKH_TO_PLAIN = {
    "ә": "а", "ғ": "г", "қ": "к", "ң": "н",
    "ө": "о", "ұ": "у", "ү": "у", "һ": "х", "і": "и"
};

export function normalize(text) {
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
    "я", "мне", "меня", "мой", "моя", "мои", "это", "по", "и", "или", "если", "сколько", "нужно",
    "из", "у", "от", "за", "про", "о", "об", "с", "к", "просят", "звонят", "делать", "был", "была"
]);

// Определяем язык сообщения. Если ничего не ясно, берем язык, выбранный в меню.
export function detectLanguage(text, selected) {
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
export function findAnswer(message, faq) {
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

export function getReply(message, selected, faq) {
    const lang = detectLanguage(message, SUPPORTED.includes(selected) ? selected : "kz");
    const item = findAnswer(message, faq);
    const reply = item ? (item.answer[lang] || item.answer.ru) : FALLBACK[lang];
    return { reply, language: lang };
}
