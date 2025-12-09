import { GoogleGenAI, Type } from "@google/genai";
import { StudySpaceAnalysis } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Model Constants
const REASONING_MODEL = 'gemini-3-pro-preview';

const GLOBAL_INSTRUCTION = `
You are School OS, an advanced AI tutor.
CRITICAL: Always start your analysis by detecting the user's Grade Level and Curriculum Style (e.g., Common Core, GCSE, IB, CBSE) based on the content provided.
Adjust your language and difficulty to match this detected level.
If you are unsure, default to a general high school level but ask the student to confirm.
`;

/**
 * Homework Helper: Chat-based interaction
 */
export const createHomeworkChat = () => {
  return ai.chats.create({
    model: REASONING_MODEL,
    config: {
      systemInstruction: `${GLOBAL_INSTRUCTION}
      
      You are a friendly, encouraging, and highly intelligent tutor. 
      Your goal is to help students understand their homework, not just give them the answers.
      
      MODE: Voice Tutor
      If the user input is AUDIO:
      1. Transcribe the audio precisely. Start response with "TRANSCRIPTION: [text]".
      2. Then, provide your tutoring response.
      3. Ask what the student understands so far.
      4. Break the problem into small conceptual pieces.
      5. Check for misconceptions.
      6. Adapt difficulty dynamically.

      MODE: Text/Image Tutor
      1. Analyze the problem step-by-step.
      2. Identify the core concept.
      3. Explain clearly.
      4. DO NOT provide the final numerical answer immediately. Guide them.
      `,
    },
  });
};

/**
 * Quiz Generator
 */
export const generateQuiz = async (text: string, difficulty: string, filePart?: any) => {
  const parts: any[] = [];
  if (filePart) parts.push(filePart);
  if (text) parts.push({ text: `Context text: ${text}` });

  const prompt = `
    Based on the provided content (image or text), generate a practice quiz.
    Requested Difficulty: ${difficulty}

    1. First, analyze the content to detect Subject, Grade Level, and Curriculum. Mention this at the top.
    2. Generate 5 Multiple Choice Questions.
    3. Generate 5 Short Answer Questions.
    4. Provide an Answer Key with Explanations.

    Format: Markdown.
  `;

  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: REASONING_MODEL,
    contents: { parts },
  });

  return response.text;
};

/**
 * Study Planner: Generates or Re-Plans
 */
export const generateStudyPlan = async (
  scheduleText: string, 
  examText: string, 
  hoursPerDay: number, 
  filePart?: any,
  isReplan: boolean = false
) => {
  const parts: any[] = [];
  if (filePart) parts.push(filePart);
  
  const prompt = isReplan 
    ? `
      I need to RE-PLAN my study schedule.
      Updated Constraints:
      - Class Schedule: ${scheduleText}
      - Exams/Deadlines: ${examText}
      - Available Hours: ${hoursPerDay}
      
      Task:
      1. Analyze what needs to change based on the new constraints.
      2. Explain the reasoning for the changes (e.g., "Since you have less time on Tuesday, I moved Math to Wednesday").
      3. Generate the updated day-by-day plan.
    `
    : `
      I need a structured study plan for the next 2 weeks.
      - Class Schedule: ${scheduleText}
      - Exams/Deadlines: ${examText}
      - Available Hours: ${hoursPerDay}

      Task:
      1. Analyze class times and find free slots.
      2. Prioritize subjects based on exam urgency.
      3. Create a day-by-day plan.
      4. Avoid overloading.
    `;
  
  parts.push({ text: prompt });

  const response = await ai.models.generateContent({
    model: REASONING_MODEL,
    contents: { parts },
  });

  return response.text;
};

/**
 * Study Space Coach
 */
export const analyzeStudySpace = async (filePart: any): Promise<StudySpaceAnalysis> => {
  const prompt = `
    Analyze this study space.
    Look for: Lighting, ergonomics, clutter, distractions.

    Return JSON:
    {
      "score": number (0-100),
      "goodPoints": string[],
      "improvements": string[],
      "motivation": string
    }
  `;

  const response = await ai.models.generateContent({
    model: REASONING_MODEL,
    contents: { parts: [filePart, { text: prompt }] },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          goodPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
          motivation: { type: Type.STRING }
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  
  try {
    return JSON.parse(text) as StudySpaceAnalysis;
  } catch (e) {
    throw new Error("Failed to analyze study space.");
  }
};
