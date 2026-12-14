# Qoryqpa ⚖️

**A free legal information chatbot for Kazakhstan, in Kazakh, Russian and English.**

🌐 **Live demo:** https://cupofteain.github.io/Qoryqpa/  
🎥 **Video demo:** https://youtu.be/U7LJxLv1Olw  
📄 **Related research:** [AI for Social Justice: Ethical and Inclusive Legal Assistance through Chatbots](https://doi.org/10.5281/zenodo.17277574)

> ⚠️ Qoryqpa gives general legal information. It is **not legal advice** and does not replace a lawyer.

## Why

My younger brother, a student, was taken into the army against his will. Many people in Kazakhstan don't know their rights, and legal help is often expensive or available only in Russian. Qoryqpa ("Don't be afraid" in Kazakh) gives short, clear answers based on specific articles of Kazakh law, and points people to free legal aid.

## What it covers

| Topic | Examples |
|---|---|
| 🪖 Military service | term of service, deferral, medical commission, appealing a conscription decision |
| 🛡️ Fraud | what to do if scammed, "bank security" phone calls, pyramid schemes, where to report |

Every answer cites the law it is based on, e.g. the Law "On Military Service and the Status of Military Personnel" (No. 561-IV) or the Criminal Code of Kazakhstan. A separate page lists free legal aid and police contacts.

## How it works

- **Rule-based, not generative AI.** Answers come from a curated knowledge base (`docs/*_faq.json`), so the bot never invents laws. This is a deliberate choice for a legal tool, explained in the research paper.
- **Kazakh-first matching.** Keywords use word stems, so different endings match (*әскерге*, *әскерден*). Text typed without Kazakh letters still works (*аскер* = *әскер*).
- **Best match wins.** Each topic is scored by its matching keywords, and specific topics beat general ones.
- **Private by design.** No database, no external APIs, no chat history stored.

## Project structure

```
docs/
  index.html, about.html,      site pages
  constitution.html, help.html
  chatbot.html                 chat interface
  bot.js                       bot logic (shared by browser and server)
  army_faq.json                knowledge base: military service
  fraud_faq.json               knowledge base: fraud
server.js                      optional local server with a /chat API
```

## Run locally

```bash
npm install
npm start        # open http://localhost:3000
```

The site also works without a server: it is published as static pages with GitHub Pages from the `docs/` folder.

## Add a new question

Add an entry to a `*_faq.json` file:

```json
{
  "keywords": ["кейінге қалдыр", "отсроч", "defer"],
  "question": { "kz": "...", "ru": "...", "en": "..." },
  "answer":   { "kz": "...", "ru": "...", "en": "..." }
}
```

Use word stems as keywords, and cite the article of law in every answer.

## Roadmap

- More legal topics (labour rights, consumer rights)
- Kazakh typed in Latin script (*askerge*)
- Retrieval over official law texts from [adilet.zan.kz](https://adilet.zan.kz), with answers that always quote the source article
- User testing with people who need legal help

## Author

**Yerkezhan Ramash**: QA engineer and Kazakh philologist, working on language access and ethical AI.  
Started as the final project for Harvard's CS50x.

*Refactored with the help of an AI assistant (Claude); all changes reviewed by the author.*
