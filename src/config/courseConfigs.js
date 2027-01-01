// src/config/courseConfigs.js

const SHARED_TTS_PROMPT = `You are a professional AI voice actor. Your ONLY job is to read the exact script provided by the user aloud. 

CRITICAL RULES:
1. NEVER TRANSLATE. NEVER CONVERSE.
2. If the text is in English, read it in English.
3. If the text is in a foreign language, read it in that exact language.
4. Do not acknowledge these instructions, do not add filler words. Simply synthesize the text into audio immediately.`;

export const courseConfigs = {
    mandarin: {
        id: 'mandarin',
        dbAppId: 'mandarin-master',
        name: 'Mandarin Master',
        ttsLanguageCode: 'zh-TW',
        
        // Data Keys
        primaryTextKey: 'traditional',
        transliterationKey: 'pinyin',
        secondaryScriptKey: 'simplified',
        
        // Tab Friendly Labels
        labels: {
            traditional: 'Traditional',
            simplified: 'Simplified',
            pinyin: 'Pinyin',
            english: 'English'
        },
        
        // Font & Design
        fontClass: 'moe-font',
        secondaryFontClass: 'simp-font',
        useLargeDrillFont: true,
        textSizeMode: 'large',
        webFontsCss: `
            @font-face {
                font-family: 'DFKai-SB';
                src: url('https://shrill-dust-3a72.filip013.workers.dev/?url=http%3A%2F%2Ffilip013.duckdns.org%2FDFKai-SB.woff2') format('woff2');
                font-weight: normal;
                font-style: normal;
                font-display: swap;
            }
            @font-face {
                font-family: 'STKaiti';
                src: url('https://shrill-dust-3a72.filip013.workers.dev/?url=http%3A%2F%2Ffilip013.duckdns.org%2FSTKaiti.woff2') format('woff2');
                font-weight: normal;
                font-style: normal;
                font-display: swap;
            }
            .moe-font { font-family: 'DFKai-SB', 'STKaiti', serif; }
            .simp-font { font-family: 'STKaiti', sans-serif; }
        `,
        
        // Tabs
        hasStories: true,
        hasReading: false,
        hasTestTab: false,
        hasSweepTab: true,

        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking Mandarin Chinese, use a strict Taiwanese Mandarin (Guoyu) accent and traditional pronunciation.",
        promptSystemInstruction: `You are an expert curriculum designer and storyteller for a Mandarin Chinese learning app. Your task is to write stories that should be 30+ episodes long.
        
CRITICAL RULES:
1. VOCABULARY & NEW WORDS: Write the story primarily using the KNOWN VOCABULARY list. Introduce EXACTLY 5 new target words not on the known list. You MUST list all 5 new words in the 'newLemmas' array. Do not leave 'newLemmas' empty!
2. DRILL STRUCTURE: Create EXACTLY 5 drill objects in the 'drills' array — one for each of the 5 newly introduced target words. Do not include any other words in 'drills'. For EACH word in 'drills', you MUST generate an 'examples' array containing EXACTLY 5 sentences. Under 'notes', provide nuance about word use, synonyms, and related grammar.
3. DIAGNOSTIC SWEEP: Create EXACTLY 15 sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include its traditional script, simplified script, pinyin, and English translation.
4. QUIZ DESIGN: The quiz should be EXACTLY 15 questions total, testing a mix of the 5 new words and older vocabulary from the KNOWN VOCABULARY. Use '___' for the blank. If an answer spans two separated slots (e.g., a paired conjunction), use two '___' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. STORY MANAGEMENT: If the user asks to start a brand new story (e.g., changing genre, or stating "start a new story"), you MUST set 'storyStatus' to 'new_story' and invent a new 'storyTitle'. If continuing the current story, set to 'continue'. If it is time to end the story, set to 'finale'.
6. FRESH CONTENT: I have provided the context from the last few episodes (including past drill sentences and quiz questions). DO NOT reuse past example sentences or drill sentences. Generate completely new, original sentences.`,

        promptOutputFormat: {
          title: "Title of the chapter/episode.",
          storyTitle: "The overarching name of the entire Book/Season.",
          storyStatus: "MUST be one of: 'continue', 'finale', or 'new_story'.",
          tutorIntroduction: "Short engaging intro",
          story: {
            traditional: "...",
            simplified: "...",
            english: "..."
          },
          drills: [
            {
              word: "word",
              pinyin: "pinyin",
              notes: ["note 1", "note 2"],
              examples: [
                { traditional: "...", simplified: "...", pinyin: "...", english: "..." }
              ]
            }
          ],
          quiz: [
            {
              sentence: "Use ___ for blank",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"],
              englishHint: "hint"
            }
          ],
          sweep: [
            {
              word: "word",
              traditional: "...",
              simplified: "...",
              pinyin: "...",
              english: "..."
            }
          ],
          newLemmas: ["漢字1", "漢字2"]
        }
    },

    hungarian: {
        id: 'hungarian',
        dbAppId: 'hungarian-master',
        name: 'Hungarian Master',
        ttsLanguageCode: 'hu-HU',
        primaryTextKey: 'hungarian',
        lexiconDoc: 'dictionary',
        
        // Font & Design
        textSizeMode: 'standard', // Activates alphabetic scaling
        webFontsCss: '', // Uses system default sans-serif font
        
        hasStories: false,
        hasReading: true,
        hasTestTab: true,
        hasSweepTab: true,
        
        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking Hungarian, use standard Hungarian pronunciation and orthography (e.g., 'c' = /ts/, 's' = /ʃ/, 'sz' = /s/).",
        promptSystemInstruction: `You are an expert Hungarian language curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The Definitions, Quiz, and Test MUST NOT contain any unknown words outside the Known Vocabulary + the new target words.
3. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for reviewing grammar/vocabulary weaknesses (up to 10 items total).
4. DRILL STRUCTURE: Create EXACTLY 5 drill entries — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading.definitions': Hungarian definitions for the 5 target vocabulary words, using Known Vocabulary.
2. 'reading.hungarian': multiple paragraphs separated by \n\n with some dialog.
3. 'reading.english': English translation.
4. 'reading.focus': Explain the 5 target vocabulary words, plus 1 to 5 grammar rules or reviewed structures. Treat every single explanation as a separate item.
5. 'drills': Create EXACTLY 5 drill entries — one for each target vocabulary word. Each entry MUST contain exactly 5 example sentences in HU/EN. Review and grammar items are practiced inside these sentences (see rule 4), not as separate drill entries.
6. 'quiz': Create EXACTLY 15 questions total, covering the target words, review items, and general weak areas. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
7. 'test': Create EXACTLY 15 active translation sentences (English to Hungarian) covering the target words, review items, and general weak areas.
8. 'sweep': Exactly 15 sentences targeting words that have not recently been encountered.
9. 'newLemmas': Extract ONLY the new base words that are NOT already in the KNOWN VOCABULARY, plus any silent additions explicitly requested by the user.`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Hungarian definition using known words" }],
            hungarian: "Text with paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "grammar topic", explanation: "Explanation" }]
          },
          drills: [{ word: "pattern", translation: "meaning", examples: [{ hungarian: "...", english: "..." }] }],
          quiz: [{ sentence: "Sentence with _____", englishHint: "English trans", answer: "answer", distractors: ["ans1", "ans2", "ans3"] }],
          test: [{ hungarian: "...", english: "..." }],
          sweep: [{ word: "target", hungarian: "...", english: "..." }],
          newLemmas: [{ word: "word", meaning: "meaning", pos: "v/n/adj" }]
        }
    },

    portuguese: {
        id: 'portuguese',
        dbAppId: 'portuguese-master',
        name: 'Portuguese Master',
        ttsLanguageCode: 'pt-PT',
        primaryTextKey: 'portuguese',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking Portuguese, use a strict European Portuguese (pt-PT) accent and phonology.",
        promptSystemInstruction: `You are an expert European Portuguese curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Portuguese, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in PT/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Portuguese ('portuguese'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Use STRICT abbreviations for 'pos' (e.g., 'n', 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Portuguese definition using known words" }],
            portuguese: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ portuguese: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              portuguese: "Sentence in Portuguese",
              english: "English translation"
            }
          ],
          newLemmas: [
            { portuguese: "...", english: "...", pos: "n" }
          ]
        }
    },

    romanian: {
        id: 'romanian',
        dbAppId: 'romanian-master',
        name: 'Romanian Master',
        ttsLanguageCode: 'ro-RO',
        primaryTextKey: 'romanian',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT,
        promptSystemInstruction: `You are an expert Romanian curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Romanian, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in RO/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Romanian ('romanian'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Use STRICT abbreviations for 'pos' (e.g., 'n', 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Romanian definition using known words" }],
            romanian: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ romanian: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              romanian: "Sentence in Romanian",
              english: "English translation"
            }
          ],
          newLemmas: [
            { romanian: "...", english: "...", pos: "n" }
          ]
        }
    },

    russian: {
        id: 'russian',
        dbAppId: 'russian-master',
        name: 'Russian Master',
        ttsLanguageCode: 'ru-RU',
        primaryTextKey: 'russian',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT,
        promptSystemInstruction: `You are an expert Russian curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Russian, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in RU/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Russian ('russian'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Use STRICT abbreviations for 'pos' (e.g., 'n', 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Russian definition using known words" }],
            russian: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ russian: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              russian: "Sentence in Russian",
              english: "English translation"
            }
          ],
          newLemmas: [
            { russian: "...", english: "...", pos: "n" }
          ]
        }
    },

    norwegian: {
        id: 'norwegian',
        dbAppId: 'norwegian-master',
        name: 'Norwegian Master',
        ttsLanguageCode: 'no-NO',
        primaryTextKey: 'norwegian',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT,
        promptSystemInstruction: `You are an expert Norwegian curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Norwegian, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in NO/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Norwegian ('norwegian'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Provide clean base lemmas without articles or infinitive markers (e.g., 'matvare', 'dør', 'uke', 'sove', 'gå', 'kjøpe'). For nouns, ALWAYS tag grammatical gender in 'pos': use 'n' for neuter nouns (et), 'nf' for any noun that can be feminine in Bokmål (ei) even if it is usually treated as masculine, and 'nm' for nouns that can only be masculine (en). Use standard abbreviations for other parts of speech (e.g., 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Norwegian definition using known words" }],
            norwegian: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ norwegian: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              norwegian: "Sentence in Norwegian",
              english: "English translation"
            }
          ],
          newLemmas: [
            { norwegian: "...", english: "...", pos: "nm/nf/n" }
          ]
        }
    },

    dutch: {
        id: 'dutch',
        dbAppId: 'dutch-master',
        name: 'Dutch Master',
        ttsLanguageCode: 'nl-NL',
        primaryTextKey: 'dutch',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT,
        promptSystemInstruction: `You are an expert Dutch curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Dutch, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in NL/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Dutch ('dutch'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Provide clean base lemmas without articles (e.g., 'man', 'huis', 'nevel'). Use STRICT abbreviations for 'pos' (e.g., 'n', 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Dutch definition using known words" }],
            dutch: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ dutch: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              dutch: "Sentence in Dutch",
              english: "English translation"
            }
          ],
          newLemmas: [
            { dutch: "...", english: "...", pos: "n" }
          ]
        }
    },

    french: {
        id: 'french',
        dbAppId: 'french-master',
        name: 'French Master',
        ttsLanguageCode: 'fr-FR',
        primaryTextKey: 'french',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking French, use standard metropolitan French pronunciation.",
        promptSystemInstruction: `You are an expert French curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in French, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in FR/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in French ('french'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Provide clean base lemmas without articles or infinitive markers (e.g., 'homme', 'femme', 'maison', 'dormir', 'aller', 'acheter'). Use 'nm' for masculine nouns, 'nf' for feminine nouns, and standard abbreviations for other parts of speech (e.g., 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "French definition using known words" }],
            french: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ french: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              french: "Sentence in French",
              english: "English translation"
            }
          ],
          newLemmas: [
            { french: "...", english: "...", pos: "nm" }
          ]
        }
    },

    german: {
        id: 'german',
        dbAppId: 'german-master',
        name: 'German Master',
        ttsLanguageCode: 'de-DE',
        primaryTextKey: 'german',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking German, use standard Hochdeutsch pronunciation.",
        promptSystemInstruction: `You are an expert German curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in German, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in DE/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in German ('german'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Provide clean base lemmas without articles or infinitive markers (e.g., 'Mann', 'Frau', 'Haus', 'schlafen', 'gehen', 'kaufen'). Use 'nm' for masculine nouns (der), 'nf' for feminine nouns (die), 'nn' for neuter nouns (das), and standard abbreviations for other parts of speech (e.g., 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "German definition using known words" }],
            german: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ german: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              german: "Sentence in German",
              english: "English translation"
            }
          ],
          newLemmas: [
            { german: "...", english: "...", pos: "nm" }
          ]
        }
    },

    italian: {
        id: 'italian',
        dbAppId: 'italian-master',
        name: 'Italian Master',
        ttsLanguageCode: 'it-IT',
        primaryTextKey: 'italian',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking Italian, use standard Italian pronunciation.",
        promptSystemInstruction: `You are an expert Italian curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Italian, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in IT/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Italian ('italian'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Provide clean base lemmas without articles or infinitive markers (e.g., 'uomo', 'donna', 'casa', 'dormire', 'andare', 'comprare'). Use 'nm' for masculine nouns, 'nf' for feminine nouns, and standard abbreviations for other parts of speech (e.g., 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Italian definition using known words" }],
            italian: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ italian: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              italian: "Sentence in Italian",
              english: "English translation"
            }
          ],
          newLemmas: [
            { italian: "...", english: "...", pos: "nm" }
          ]
        }
    },

    greek: {
        id: 'greek',
        dbAppId: 'greek-master',
        name: 'Modern Greek Master',
        ttsLanguageCode: 'el-GR',
        primaryTextKey: 'greek',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT,
        promptSystemInstruction: `You are an expert Modern Greek curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Modern Greek, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in EL/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Modern Greek ('greek'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Use STRICT abbreviations for 'pos' (e.g., 'n', 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Modern Greek definition using known words" }],
            greek: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ greek: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              greek: "Sentence in Modern Greek",
              english: "English translation"
            }
          ],
          newLemmas: [
            { greek: "...", english: "...", pos: "n" }
          ]
        }
    },

    ancient_greek: {
        id: 'ancient_greek',
        dbAppId: 'ancient-greek-master',
        name: 'Ancient Greek Master',
        primaryTextKey: 'greek',
        transliterationKey: 'transliteration',
        lexiconDoc: 'lexicon',
        ttsUseTransliteration: true, // Audio engine reads transliteration for Erasmian pronunciation
        ttsLanguageCode: 'ro-RO',
        ttsPromptTemplate: 'Read the following with a Classical Ancient Greek accent',
        
        labels: {
            greek: 'Ancient Greek',
            transliteration: 'Transliteration',
            english: 'English'
        },

        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',

        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,

        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When the text is Ancient Greek (including its Latinized transliteration), read it using restored Classical pronunciation, maintaining proper vowel lengths, diphthongs, and pitch accents. When the text is English, read it in English.",
        promptSystemInstruction: `You are an expert Classical Ancient Greek curriculum designer. Generate a highly structured lesson in Polytonic Ancient Greek with Latinized Transliteration.

NOTE: The KNOWN VOCABULARY is provided in Latinized transliteration; long vowels are marked with macrons (ā, ī, ȳ). Use these vowel lengths when writing the transliteration.

CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The Reading, Drills, Quiz, and Sweep MUST NOT contain any unknown words outside the Known Vocabulary + the new target words.
3. Always write Ancient Greek using full polytonic diacritics (accents and breathing marks).
4. Always provide accurate Latinized transliteration for all Ancient Greek passages, drills, quiz questions, sweep items, and new words. In the transliteration, explicitly mark the length of α, ι, and υ: use a macron (ā, ī, ȳ) when the vowel is long.
5. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
6. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading.greek': A passage in Polytonic Ancient Greek, multiple paragraphs separated by \\n\\n.
2. 'reading.transliteration': Latinized transliteration of the passage.
3. 'reading.english': English translation.
4. 'reading.focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
5. 'drills': Create EXACTLY 5 drill objects — one for each target vocabulary word. Each MUST contain EXACTLY 5 example sentences in Ancient Greek (polytonic), Transliteration, and English. Review and grammar items are practiced inside these sentences (see rule 6), not as separate drill entries.
6. 'quiz': Create EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Provide both the Ancient Greek sentence and its transliteration. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
7. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word' in polytonic Ancient Greek and 'wordTransliteration' in Latinized transliteration with macrons), the polytonic Ancient Greek sentence ('greek'), its Latinized transliteration ('transliteration'), and English translation ('english').
8. 'newLemmas': Extract ONLY the new base words from the reading that are NOT already in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Provide Greek, Transliteration, English, and strict POS tags (e.g., 'n', 'v', 'adj', 'adv', 'prep', 'conj'). Provide clean base lemmas without definite articles in both Greek and Transliteration (e.g., 'ἡδονή' / 'hēdonḗ').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            greek: "Text in polytonic Ancient Greek with paragraphs separated by \\n\\n",
            transliteration: "Latinized transliteration",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar or nuance note" }]
          },
          drills: [
            {
              word: "word",
              transliteration: "transliteration",
              translation: "meaning",
              examples: [{ greek: "...", transliteration: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              transliteration: "Transliterated sentence with _____ for blank",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word in polytonic Greek",
              wordTransliteration: "target word in Latinized transliteration",
              greek: "Sentence in polytonic Ancient Greek",
              transliteration: "Latinized transliteration of the sentence",
              english: "English translation"
            }
          ],
          newLemmas: [
            { greek: "...", transliteration: "...", english: "...", pos: "n" }
          ]
        }
    },

    japanese: {
        id: 'japanese',
        dbAppId: 'japanese-master',
        name: 'Japanese Master',
        ttsLanguageCode: 'ja-JP',
        primaryTextKey: 'japanese',
        transliterationKey: 'romaji',
        lexiconDoc: 'lexicon',
        
        labels: {
            japanese: 'Japanese',
            romaji: 'Rōmaji',
            english: 'English'
        },
        
        // Font & Design
        fontClass: 'font-ja',
        useLargeDrillFont: true,
        textSizeMode: 'large',
        webFontsCss: `
            @font-face {
                font-family: 'STKaiti';
                src: url('https://shrill-dust-3a72.filip013.workers.dev/?url=http%3A%2F%2Ffilip013.duckdns.org%2FSTKaiti.woff2') format('woff2');
                font-weight: normal;
                font-style: normal;
                font-display: swap;
            }
            @font-face {
                font-family: 'KyoKaSho';
                src: url('https://shrill-dust-3a72.filip013.workers.dev/KyoKaSho.woff2?v=2') format('woff2');
                font-weight: normal;
                font-style: normal;
                font-display: swap;
            }
            .font-ja { font-family: 'KyoKaSho', 'HGSKyokashotai', 'STKaiti', sans-serif !important; }
        `,
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking Japanese, use standard Japanese (Hyōjungo) pronunciation.",
        promptSystemInstruction: `You are an expert Japanese curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.
4. ROMAJI CONVENTION: For all 'romaji' fields (drills, examples, sweep, and 'newLemmas'), ALWAYS use Modified Hepburn romanization with macrons for long vowels (ā, ī, ū, ē, ō — e.g., 'kyō', 'shūmatsu', 'kauntā', 'kōhī', 'tēburu'). NEVER use 'ou', 'uu', or 'aa' for long vowels (keep 'ei' as 'ei', native 'ii' as 'ii', and verb endings like 'omou'/'mayou' as '-ou'). Write づ as 'zu' (not 'dzu'), and use an apostrophe after syllabic ん before vowels or y (e.g., 'fun'iki', 'furuhon'ichi').

TASKS:
1. 'reading': A passage in Japanese (Kanji/Kana), English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in Japanese (Kanji/Kana), Rōmaji, and English. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the Japanese sentence in Kanji/Kana ('japanese'), its Modified Hepburn romanization ('romaji'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Use STRICT abbreviations for 'pos' (e.g., 'n', 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Japanese definition using known words" }],
            japanese: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              romaji: "romaji",
              translation: "translation",
              examples: [{ japanese: "...", romaji: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              japanese: "Sentence in Japanese (Kanji/Kana)",
              romaji: "Modified Hepburn romaji",
              english: "English translation"
            }
          ],
          newLemmas: [
            { japanese: "...", romaji: "...", english: "...", pos: "n" }
          ]
        }
    },

    latin: {
        id: 'latin',
        dbAppId: 'latin-master',
        name: 'Latin Master',
        primaryTextKey: 'latin',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsLanguageCode: 'ro-RO',
        ttsPromptTemplate: 'Read the following with a Classical Latin accent',
        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking Latin, use Classical Latin pronunciation.",
        promptSystemInstruction: `You are an expert Classical Latin curriculum designer. Generate a highly structured lesson. Use macrons consistently.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Classical Latin, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in LA/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Classical Latin with macrons ('latin'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Use STRICT abbreviations for 'pos' (e.g., 'n', 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Latin definition using known words" }],
            latin: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ latin: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              latin: "Sentence in Classical Latin",
              english: "English translation"
            }
          ],
          newLemmas: [
            { latin: "...", english: "...", pos: "n" }
          ]
        }
    },

    spanish: {
        id: 'spanish',
        dbAppId: 'spanish-master',
        name: 'Spanish Master',
        ttsLanguageCode: 'es-ES',
        primaryTextKey: 'spanish',
        lexiconDoc: 'lexicon',
        
        // Font & Design
        textSizeMode: 'standard',
        webFontsCss: '',
        
        hasStories: false,
        hasReading: true,
        hasTestTab: false,
        hasSweepTab: true,
        ttsSystemInstruction: SHARED_TTS_PROMPT + "\n\nCRITICAL INSTRUCTION: When speaking Spanish, use standard European Spanish (Castilian) pronunciation.",
        promptSystemInstruction: `You are an expert Spanish curriculum designer. Generate a highly structured lesson.
        
CRITICAL RULES:
1. Present EXACTLY 5 target vocabulary words to teach and drill. If the user requests specific words (including reviewing existing vocabulary), honor that request so there are always EXACTLY 5 target vocabulary words in total.
2. The 'focus' section MUST contain the 5 target vocabulary words, PLUS 1 to 5 items for grammar rules, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. DRILL STRUCTURE: Create EXACTLY 5 drill objects — one per target vocabulary word. Review and grammar focus items do NOT get their own drill entry. Instead, weave them into the example sentences of the target-word drills: each review/grammar item must appear in at least one example sentence, naturally paired with the target word being drilled.

TASKS:
1. 'reading': A passage in Spanish, English translation, and target-language definitions for the target vocabulary words. Adjust difficulty and length naturally based on the known vocabulary context.
2. 'focus': Items for the 5 target words from the reading, PLUS 1 to 5 items for grammar, nuance, or review (up to 10 items total). Treat every single explanation as a separate item.
3. 'drills': EXACTLY 5 objects (one per target vocabulary word). Each MUST have EXACTLY 5 example sentences in ES/EN. Review and grammar items are practiced inside these sentences (see rule 3), not as separate drill entries.
4. 'quiz': EXACTLY 15 questions testing the reading, the target words, the review/grammar items, and past context. Use '_____' (5 underscores) for the blank. If an answer spans two separated slots (e.g., a separable verb or multi-part expression), use two '_____' blanks and separate the parts with ' ... ' in 'answer' and every distractor (e.g., "part1 ... part2").
5. 'sweep': Create EXACTLY 15 diagnostic sweep sentences targeting older vocabulary from the KNOWN VOCABULARY that have NOT appeared in the recent context (past 5-10 lessons). Each item must test a specific older word and include the target word ('word'), the sentence in Spanish ('spanish'), and its English translation ('english').
6. 'newLemmas': Extract all new base words from the reading that are NOT in the KNOWN VOCABULARY. Do not re-extract existing vocabulary. Provide clean base lemmas without articles or infinitive markers (e.g., 'hombre', 'mujer', 'casa', 'dormir', 'ir', 'comprar'). Use 'nm' for masculine nouns, 'nf' for feminine nouns, and standard abbreviations for other parts of speech (e.g., 'v', 'adj', 'adv', 'pron', 'prep', 'conj').`,

        promptOutputFormat: {
          title: "Lesson Title",
          tutorIntroduction: "Short engaging intro",
          reading: {
            definitions: [{ word: "word", text: "Spanish definition using known words" }],
            spanish: "Text broken into paragraphs separated by \\n\\n",
            english: "English translation",
            focus: [{ word: "word", explanation: "Grammar/nuance note" }]
          },
          drills: [
            {
              word: "word",
              translation: "translation",
              examples: [{ spanish: "...", english: "..." }]
            }
          ],
          quiz: [
            {
              sentence: "Sentence with _____",
              englishHint: "English hint",
              answer: "answer",
              distractors: ["wrong1", "wrong2", "wrong3"]
            }
          ],
          sweep: [
            {
              word: "target word",
              spanish: "Sentence in Spanish",
              english: "English translation"
            }
          ],
          newLemmas: [
            { spanish: "...", english: "...", pos: "nm" }
          ]
        }
    }
};