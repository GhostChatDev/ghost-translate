# Product definition

## Project snapshot

- **Working name:** Ghost Translate
- **Tagline:** Speak freely. Understand everyone.
- **One-sentence description:** A mobile-first web app that translates typed or spoken text between languages, lets you listen to the translation, and keeps a private history on your own device.
- **Project type:** Web app (React + TypeScript + Vite front end, Node + Express server). iOS and Android apps may come later.
- **Current stage:** Version 1 (MVP).

## Audience

- **Primary audience:** People who work in more than one language — newcomers in a new country, foreign-language learners, travellers, and bilingual families. They use a phone most of the time and want a fast, calm, readable translator.
- **Secondary audience:** Desktop and tablet users who paste longer sentences.
- **User goal:** Turn a sentence in one language into another language they can read or hear, quickly, and find it again later.
- **Assumptions to avoid:** Do not assume the user has an account, a fast connection, a browser with speech support, or English as a first language.

## Purpose and scope

- **Core purpose:** Reliable text translation with a calm, premium feel. Real translations only; never a made-up result.
- **Primary journey:** Open the app → Welcome (first visit) → Home → Translate → choose languages → type or speak → Translate → read, copy or listen → history saved on the device, reopenable and deletable.
- **Success looks like:** A person can translate English → French in three taps, the result comes from the configured provider, and the translation is still in history after a refresh.
- **In scope now:** Welcome, Home (with recent local history and a privacy notice), Translate (language pickers, swap, text input, clear, translate, result, copy, listen, microphone where supported, loading/empty/success/error states), local history with delete one / clear all, provider adapter on the server.
- **Out of scope for version 1:** accounts and sign-in, cloud-synced history, camera translation, live conversation mode, offline packs, native apps, analytics.
- **Open questions:** None blocking. Which hosting provider to deploy on is still open (see README deployment notes).

## Platform and environment

- **Target platforms:** Any modern browser (Chrome, Edge, Safari, Firefox). Mobile-first, also tablet and desktop.
- **Form factors:** 390 px phone up to wide desktop; portrait and landscape; touch, mouse and keyboard.
- **Technology constraints:** React, TypeScript, Vite, Node.js 20+ and Express. DeepL API as the first provider, kept behind an adapter. API key only on the server.
- **Offline and connectivity:** Needs a connection to translate. Local history works without a connection; the app says so.
- **Accessibility:** Semantic HTML, labelled controls, visible focus rings, keyboard operation, reduced-motion support, readable contrast (4.5:1), Dynamic-Type-friendly rem sizes, 44 px touch targets.
- **Data and privacy:** Translated text is sent to the configured translation provider and to no one else. History stays in this browser's storage and does not sync. Translation text is not logged by default.

## Things that must not change

- **Product behavior:** The app never invents a translation; a provider failure shows an error. Microphone permission is requested only after a tap on the microphone. History stays local.
- **Scope boundaries:** Do not add sign-in, camera, live conversation, or "coming soon" buttons that look active.
- **Compatibility:** Language codes follow the provider's documented set (DeepL). The default pair is English → French.
- **Content and tone:** Friendly and direct. No marketing claims about features that are not built.
- **Brand or visual constraints:** Ghost Translate name, tagline, and the Ghost Orb. Never copy the reference app's name, logo, avatar or branding.
- **Technical or operational limits:** No new paid services without asking. Text limit 1000 characters, request body limit 16 kB, provider timeout 15 s, basic rate limiting.
- **Approval required for:** Adding a paid service, changing the provider, changing the default language pair, or expanding scope.

## Notes and source material

- `ghost-translate` (blueprint file in the repository root): product, design direction, API shape and testing checklist written by the project owner.
- `DESIGN.md`: visual direction and tokens.
- Reference image: described in the request (deep navy and black backgrounds, soft blue and cyan glow, rounded glass panels, white text, glowing orb). The image file itself was not delivered to this task, so the written description is the brief.
