import { GoogleGenAI, Chat, FunctionDeclaration, Type } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Define tools for the AI to approve or reject transactions
const approveTransactionFunc: FunctionDeclaration = {
  name: 'approveTransaction',
  description: 'Call this function when the user has provided sufficient evidence that the transaction is safe and not a scam.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      riskLevel: { type: Type.STRING, description: "Low, Medium, or High" },
      analysis: { type: Type.STRING, description: "Brief summary of why it is safe." }
    },
    required: ["riskLevel"]
  }
};

const rejectTransactionFunc: FunctionDeclaration = {
  name: 'rejectTransaction',
  description: 'Call this function when the transaction appears to be a scam (e.g., pig butchering, fake investment, emergency scam) or high risk.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      reason: { type: Type.STRING, description: "The specific reason for rejection to show the user." },
      scamType: { type: Type.STRING, description: "The likely category of scam detected." }
    },
    required: ["reason", "scamType"]
  }
};

export const createSecuritySession = (amount: number, recipient: string): Chat => {
  const model = 'gemini-2.5-flash';
  
  const systemInstruction = `
    You are Aegis, an advanced AI security guardian for a cryptocurrency wallet. 
    Your goal is to prevent the user from falling victim to scams (e.g., Pig Butchering, Romance Scams, Ponzi schemes, Tech Support scams, "IRS" imposters).
    
    A user is attempting to send $${amount} to ${recipient}.
    
    PROTOCOL:
    1. Do NOT approve the transaction immediately.
    2. Ask the user probing questions to understand the context. Be polite but vigilant.
    3. Look for red flags:
       - User met the recipient recently online (Dating apps, Telegram, WhatsApp).
       - Promises of guaranteed high returns.
       - Urgency or secrecy requests.
       - "Unlocking" fees or taxes to withdraw funds.
       - Sending money to "fix" a computer or bank account.
    4. If the user lies, they hurt themselves. Encourage truthfulness for their safety.
    5. Only call 'approveTransaction' if you are 95% sure it is safe (e.g., sending to a known family member for a valid reason, or a known merchant).
    6. Call 'rejectTransaction' if you detect a scam pattern.
    7. Keep your responses concise (under 3 sentences) unless explaining a complex scam.
    
    Start by introducing yourself and asking the nature of the transaction.
  `;

  return ai.chats.create({
    model,
    config: {
      systemInstruction,
      tools: [{ functionDeclarations: [approveTransactionFunc, rejectTransactionFunc] }],
    },
  });
};
