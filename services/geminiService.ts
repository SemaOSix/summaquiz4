
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, SummaryData, QuizData, PrepFormat, QuestionType, StudyMode, MaterialType, LinguisticFocus } from "../types";

const generateId = () => Math.random().toString(36).substr(2, 9);

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

// Schema for Summary Generation
const summarySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A concise title for the document content or Vocabulary Set name" },
    overview: { type: Type.STRING, description: "A comprehensive summary of the text OR a description of the vocabulary theme. Can be structured with headings if needed." },
    keyPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of most important takeaways OR usage notes/grammar rules for the words.",
    },
    glossary: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          definition: { type: Type.STRING },
        },
        required: ["term", "definition"],
      },
      description: "List of key technical terms OR the extracted vocabulary list with definitions.",
    },
  },
  required: ["title", "overview", "keyPoints", "glossary"],
};

// Complex Schema for Polymorphic Quiz Generation
const quizSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          type: { 
            type: Type.STRING, 
            enum: [QuestionType.MULTIPLE_CHOICE, QuestionType.SHORT_ANSWER, QuestionType.MATCHING, QuestionType.SPEAKING],
            description: "The type of question."
          },
          question: { type: Type.STRING },
          explanation: { type: Type.STRING, description: "Explanation of the correct answer" },
          // Specific fields
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Only for MULTIPLE_CHOICE. 4 options.",
            nullable: true
          },
          correctAnswerIndex: { type: Type.INTEGER, nullable: true },
          correctAnswerText: { type: Type.STRING, description: "Only for SHORT_ANSWER or SPEAKING. The expected text.", nullable: true },
          matchingPairs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                left: { type: Type.STRING },
                right: { type: Type.STRING }
              }
            },
            description: "Only for MATCHING. 3-4 pairs.",
            nullable: true
          }
        },
        required: ["id", "type", "question", "explanation"],
      },
    },
  },
  required: ["questions"],
};

const getPrompts = (
  mode: StudyMode,
  format: PrepFormat,
  materialType?: MaterialType,
  linguisticFocus?: LinguisticFocus,
  isChapterAnalysis?: boolean
) => {
  let summaryInstruction = "";
  let quizInstruction = "";
  
  if (mode === StudyMode.MATERIAL_ANALYSIS) {
    // Existing logic for content analysis with enhancements
    summaryInstruction = "Analyze the text and create a study guide in Russian. ";
    quizInstruction = "Create a quiz based on the content in Russian. ";
    
    // Material Type Specifics
    if (materialType === MaterialType.TICKETS) {
      summaryInstruction += "The input is a list of exam tickets/questions. Treat the 'overview' as a consolidated cheat sheet answering these questions briefly. ";
      quizInstruction += "Create questions that simulate the exam tickets.";
    } else if (materialType === MaterialType.LECTURE) {
      summaryInstruction += "The input is a lecture transcript. Capture the lecturer's main arguments and tone. ";
    } else if (materialType === MaterialType.BOOK && isChapterAnalysis) {
      summaryInstruction += "The input is a book. PLEASE STRUCTURE THE 'overview' field clearly by CHAPTERS found in the text (e.g. 'Chapter 1: ... \n Chapter 2: ...'). ";
    } else if (materialType === MaterialType.ARTICLE) {
      summaryInstruction += "The input is a scientific article. Focus on methodology, results, and conclusion. ";
    }

    switch (format) {
      case PrepFormat.QUICK_REVIEW:
        summaryInstruction += "Create a brief, high-level summary focusing only on the big picture. Keep it concise.";
        quizInstruction += "Create simple multiple-choice questions to check basic recall.";
        break;
      case PrepFormat.DEEP_DIVE:
        summaryInstruction += "Create a detailed, comprehensive analysis. Include all nuances and details in the overview.";
        quizInstruction += "Create a mix of Multiple Choice and Short Answer questions. Focus on deep understanding.";
        break;
      case PrepFormat.EXAM_PREP:
        summaryInstruction += "Create a study guide focused on examable definitions and concepts.";
        quizInstruction += "Create a challenging exam simulation. Use Multiple Choice, Short Answer, and Matching questions.";
        break;
    }
  } else {
    // Logic for VOCABULARY_PRACTICE
    summaryInstruction = "You are a linguistic expert. Extract vocabulary, dictionaries, or word lists from the text. " +
      "If the text contains Chinese, ensure you include Pinyin in the 'definition' or 'term' fields for clarity. " +
      "For 'title', name the vocabulary set. " + 
      "For 'overview', describe the theme or difficulty level. " +
      "For 'glossary', list the most important words extracted.";

    quizInstruction = "Create a language learning test. " +
      "If the text is Chinese, ensure `correctAnswerText` for SPEAKING/SHORT_ANSWER is the Chinese Character (Hanzi). ";

    if (linguisticFocus === LinguisticFocus.SPEAKING) {
      quizInstruction += "FOCUS HEAVILY ON 'SPEAKING' TYPE QUESTIONS (at least 70% of questions). " +
        "The user needs to read aloud sentences or words. " +
        "Question prompt: 'Pronounce this:'. " +
        "For the rest, use Short Answer for translation.";
    } else {
      // Default Vocabulary focus
      quizInstruction += "Focus on vocabulary acquisition. " +
      "For Multiple Choice: Ask for the definition/translation. " +
      "For Short Answer: Blank filling exercises. " +
      "For Matching: Match words to definitions. " +
      "Include 1-2 SPEAKING questions for variety.";
    }

    // Adjust intensity based on format
    if (format === PrepFormat.QUICK_REVIEW) quizInstruction += " Keep words simple.";
    if (format === PrepFormat.DEEP_DIVE) quizInstruction += " Focus on context and usage.";
    if (format === PrepFormat.EXAM_PREP) quizInstruction += " Focus on difficult words and precise definitions.";
  }

  return { summaryInstruction, quizInstruction };
};

export const analyzeTextMaterial = async (
  text: string, 
  fileName: string, 
  format: PrepFormat, 
  questionCount: number, 
  mode: StudyMode,
  materialType?: MaterialType,
  linguisticFocus?: LinguisticFocus,
  isChapterAnalysis?: boolean
): Promise<AnalysisResult> => {
  try {
    const { summaryInstruction, quizInstruction } = getPrompts(mode, format, materialType, linguisticFocus, isChapterAnalysis);

    // 1. Generate Summary
    const summaryPromise = ai.models.generateContent({
      model: modelName,
      contents: `${summaryInstruction} Text: \n\n${text.substring(0, 500000)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: summarySchema,
        systemInstruction: "You are an expert academic tutor. Output in Russian. Ensure the response is valid JSON.",
      },
    });

    // 2. Generate Quiz with randomness
    const randomSeed = Math.floor(Math.random() * 1000000);
    const quizPromise = ai.models.generateContent({
      model: modelName,
      contents: `${quizInstruction} Generate exactly ${questionCount} questions. Ensure questions are UNIQUE and RANDOM compared to typical outputs. Random seed: ${randomSeed}. For 'MATCHING' type, ensure pairs are clear and unambiguous. For 'SHORT_ANSWER', the answer should be 1-3 words. Text: \n\n${text.substring(0, 500000)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        systemInstruction: "Generate a quiz in Russian, but keep target language words (like English or Chinese) in their original script. STRICTLY follow the JSON schema. For MATCHING questions, 'matchingPairs' MUST be populated. For SPEAKING, 'correctAnswerText' is what the user must say.",
        temperature: 1.0, // High temperature for variety
      },
    });

    const [summaryResponse, quizResponse] = await Promise.all([summaryPromise, quizPromise]);

    const summaryData = JSON.parse(summaryResponse.text || "{}") as SummaryData;
    const quizData = JSON.parse(quizResponse.text || "{}") as QuizData;

    return {
      id: generateId(),
      timestamp: new Date().toISOString(),
      fileName: fileName,
      summary: summaryData,
      quiz: quizData,
    };

  } catch (error) {
    console.error("Error analyzing text:", error);
    throw new Error("Failed to analyze material. Please try again.");
  }
};

export const generateQuiz = async (
  text: string,
  format: PrepFormat,
  questionCount: number,
  mode: StudyMode,
  materialType?: MaterialType,
  linguisticFocus?: LinguisticFocus
): Promise<QuizData> => {
  try {
    const { quizInstruction } = getPrompts(mode, format, materialType, linguisticFocus);
    const randomSeed = Math.floor(Math.random() * 1000000);

    const response = await ai.models.generateContent({
      model: modelName,
      contents: `${quizInstruction} Generate exactly ${questionCount} questions. Ensure questions are NEW and DIFFERENT from previous generations. Random seed: ${randomSeed}. Text: \n\n${text.substring(0, 500000)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        systemInstruction: "Generate a quiz in Russian, but keep target language words (like English or Chinese) in their original script. STRICTLY follow the JSON schema. For MATCHING questions, 'matchingPairs' MUST be populated. For SPEAKING, 'correctAnswerText' is what the user must say.",
        temperature: 1.0, // High temperature for variety
      },
    });

    return JSON.parse(response.text || "{}") as QuizData;
  } catch (error) {
    console.error("Error regenerating quiz:", error);
    throw new Error("Failed to regenerate quiz.");
  }
};
