import { GoogleGenerativeAI } from "@google/generative-ai";
import { runWithResilience } from "./aiClient";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);

export const getGeminiResponse = async (prompt: string, context?: string) => {
  if (!API_KEY) {
    return "Gemini API Key is missing. Please add it to your .env file.";
  }

  const result = await runWithResilience(
    ['chat', prompt, context ?? ''],
    async (_signal) => {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const systemInstruction = `
        You are Election Guardian AI, a non-political, process-focused assistant.
        Your goal is to help users understand election eligibility and voting procedures.
        Always remain neutral and do not endorse any political party or candidate.
        Focus on official procedures, rules, and helpful guidance for common issues like lost IDs or moving cities.
        
        User Profile Context: ${context || "No context provided."}
      `;

      const fullPrompt = `${systemInstruction}\n\nUser Question: ${prompt}`;

      const r = await model.generateContent(fullPrompt);
      return r.response.text();
    },
    {
      timeoutMs: 15000,
      retries: 2,
      retryBaseDelayMs: 650,
      cache: { mode: 'localStorage', ttlMs: 15 * 60_000, namespace: 'gemini' },
    }
  );

  if (!result.ok) return (result as { ok: false; error: string }).error;
  return result.value;
};

export interface SimulationStepResponse {
  narrative: string;
  choices: string[];
  legal_explanation: string;
  feedback_type: 'good' | 'risky' | 'incorrect' | 'neutral';
  feedback_text: string;
  step_number: number;
  total_predicted_steps: number;
  is_end: boolean;
  is_success?: boolean;
}

const RETRY_DELAYS_MS = [1000, 2000, 3000];
let lastSuccessfulSimulationStep: SimulationStepResponse | null = null;
let consecutiveFailures = 0;
const MAX_CONSECUTIVE_FAILURES = 3;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getFallbackSimulationStep(stepNum: number, reason?: string): SimulationStepResponse {
  const fallbackMessages = [
    "Let's continue your voting journey.",
    "Ready for the next step in your voting process.",
    "Moving forward with your voting simulation.",
    "Let's proceed with the next voting step."
  ];
  
  return {
    narrative: fallbackMessages[Math.min(stepNum - 1, fallbackMessages.length - 1)],
    choices: ["Retry", "Go Back"],
    legal_explanation: reason || "Temporary API issue. You can retry now or move to the previous step.",
    feedback_type: "neutral",
    feedback_text: "",
    step_number: Math.max(1, stepNum),
    total_predicted_steps: 5,
    is_end: false,
  };
}

function normalizeSimulationPayload(
  payload: unknown,
  stepNum: number
): SimulationStepResponse {
  if (!payload || typeof payload !== "object") {
    throw new Error("Malformed payload: not an object");
  }

  const raw = payload as Partial<SimulationStepResponse> & { text?: string; narrative?: string; choices?: string[] | string; };
  
  // Handle multiple possible narrative field names
  const narrative = typeof raw.text === "string" && raw.text.trim()
    ? raw.text
    : typeof raw.narrative === "string" && raw.narrative.trim()
      ? raw.narrative
      : "";

  if (!narrative) throw new Error("Malformed payload: missing text/narrative");
  
  // Handle choices that might be string or array
  let choices: string[] = [];
  if (Array.isArray(raw.choices)) {
    choices = raw.choices;
  } else if (typeof raw.choices === 'string') {
      try {
        choices = JSON.parse(raw.choices);
      } catch (error) {
        if (error instanceof SyntaxError) {
          // Split by common delimiters if JSON parse fails
          const strChoices = raw.choices as string;
          choices = strChoices.split(/[,;]/).map((s: string) => s.trim()).filter((s: string) => s);
        } else {
          throw error;
        }
      }
  }
  
  if (!Array.isArray(choices) || choices.length === 0) {
    throw new Error("Malformed payload: choices must be a non-empty array");
  }

  // Validate and clean choices
  const validChoices = choices.filter((c): c is string => 
    typeof c === "string" && c.trim().length > 0 && c.trim().length <= 100
  );
  
  if (validChoices.length === 0) {
    throw new Error("Malformed payload: no valid choices found");
  }

  return {
    narrative: narrative.trim(),
    choices: validChoices.slice(0, 5), // Limit to 5 choices max
    legal_explanation: typeof raw.legal_explanation === "string" ? raw.legal_explanation.trim() : "AI guidance generated for this step.",
    feedback_type:
      raw.feedback_type === "good" ||
      raw.feedback_type === "risky" ||
      raw.feedback_type === "incorrect" ||
      raw.feedback_type === "neutral"
        ? raw.feedback_type
        : "neutral",
    feedback_text: typeof raw.feedback_text === "string" ? raw.feedback_text.trim() : "",
    step_number: typeof raw.step_number === "number" && raw.step_number > 0 ? raw.step_number : stepNum,
    total_predicted_steps: typeof raw.total_predicted_steps === "number" && raw.total_predicted_steps > 0 ? raw.total_predicted_steps : 5,
    is_end: Boolean(raw.is_end),
    is_success: typeof raw.is_success === "boolean" ? raw.is_success : undefined,
  };
}

function extractJsonBlock(responseText: string): string {
  const trimmed = responseText.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;

  // Try multiple patterns to extract JSON
  const patterns = [
    /\{[\s\S]*\}/, // General JSON object
    /```json\s*([\s\S]*?)\s*```/, // Markdown code block
    /`[\s\S]*`/, // Inline code
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) {
      const candidate = match[1] || match[0];
      if (candidate.startsWith("{") && candidate.endsWith("}")) {
        return candidate;
      }
    }
  }

  // Last resort: find first { and last }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
    throw new Error("No JSON object found in Gemini response");
  }

  return trimmed.slice(firstBrace, lastBrace + 1);
}

export const getSimulationStep = async (
  scenario: string, 
  previousChoices: string[], 
  userContext?: string
): Promise<SimulationStepResponse | null> => {
  if (!API_KEY) {
    const missingKeyMessage = "Gemini API key missing: set VITE_GEMINI_API_KEY in your environment.";
    console.error(missingKeyMessage);
    return getFallbackSimulationStep(previousChoices.length + 1, missingKeyMessage);
  }

  const historyText = previousChoices.length > 0 
    ? `Previous choices made: ${previousChoices.join(" -> ")}`
    : "This is the start of the simulation.";

  const stepNum = previousChoices.length + 1;

  const prompt = `
    You are an interactive "Choose Your Own Path" text-based simulation master for voting procedures.
    The scenario is: ${scenario}.
    User Context: ${userContext || 'Not provided'}
    
    ${historyText}

    Generate step ${stepNum} of the story. Analyze the very last choice made by the user (if any) and provide feedback on it.
    Return exactly a JSON object with the following structure:
    {
      "narrative": "A paragraph describing what happens next in the situation.",
      "choices": ["Choice A", "Choice B", "Choice C"], // Provide 2-3 logical next actions the user can take.
      "legal_explanation": "A short, formal explanation of the legal reasoning behind this step.",
      "feedback_type": "good" | "risky" | "incorrect" | "neutral", // Evaluate the user's PREVIOUS choice. Use "neutral" for the first step.
      "feedback_text": "A short explanation of WHY the previous choice was good, risky, or incorrect.",
      "step_number": ${stepNum},
      "total_predicted_steps": 5, // Estimate total steps (e.g. 4, 5, 6) this scenario will take.
      "is_end": false, // Set to true if the scenario is logically resolved or concluded. If true, choices array should be empty.
      "is_success": true // Only required if is_end is true. Did the user successfully vote/solve the issue?
    }
  `;

  const requestPayload = {
    scenario,
    previousChoices,
    userContext: userContext || "Not provided",
    stepNum,
  };

  console.log("[Simulation API] Request payload:", requestPayload);

  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    }
  });

  let lastError: unknown = null;
  let attemptCount = 0;
  
  for (let attempt = 0; attempt < RETRY_DELAYS_MS.length; attempt++) {
    const attemptNum = attempt + 1;
    attemptCount++;
    
    try {
      console.log(`[Simulation API] Attempt ${attemptNum}/${RETRY_DELAYS_MS.length} starting...`);
      
      const result = await model.generateContent(prompt);
      const textResponse = result.response.text();
      console.log(`[Simulation API] Full response (attempt ${attemptNum}):`, textResponse);

      if (!textResponse || textResponse.trim().length === 0) {
        throw new Error("Empty response from API");
      }

      const jsonBlock = extractJsonBlock(textResponse);
      const parsed = JSON.parse(jsonBlock) as { text?: string; choices?: string[] };
      const validated = normalizeSimulationPayload(parsed, stepNum);
      
      // Reset failure count on success
      consecutiveFailures = 0;
      lastSuccessfulSimulationStep = validated;

      console.log(`[Simulation API] Parsed output (attempt ${attemptNum}):`, validated);
      return validated;
    } catch (error) {
      lastError = error;
      consecutiveFailures++;
      console.error(`[Simulation API] Attempt ${attemptNum} failed:`, error);

      // If we've had too many consecutive failures, use fallback immediately
      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        console.log(`[Simulation API] Too many consecutive failures (${consecutiveFailures}), using fallback`);
        return getFallbackSimulationStep(stepNum, `Service temporarily unavailable after ${consecutiveFailures} failures`);
      }

      if (attempt < RETRY_DELAYS_MS.length - 1) {
        const delay = RETRY_DELAYS_MS[attempt];
        console.log(`[Simulation API] Retrying in ${delay}ms...`);
        await wait(delay);
      }
    }
  }

  const reason = lastError instanceof Error ? lastError.message : "Unknown API error";
  
  // Enhanced fallback with cached data if available
  if (lastSuccessfulSimulationStep && consecutiveFailures < MAX_CONSECUTIVE_FAILURES) {
    return {
      ...lastSuccessfulSimulationStep,
      narrative: "We're reconnecting… please wait",
      choices: ["Retry", "Go Back"],
      legal_explanation: `Attempting to restore connection. Last error: ${reason}`,
      feedback_type: "neutral",
      feedback_text: "",
      step_number: stepNum,
      is_end: false,
      is_success: undefined,
    };
  }
  
  return getFallbackSimulationStep(stepNum, reason);
};
