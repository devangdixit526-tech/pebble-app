import { GoogleGenAI, Type } from "@google/genai";

export const parseExpenseWithGemini = async (messageText, tripMembers = []) => {
  const memberList = tripMembers
    .map((m) => `${m.name} (${m.handle})`)
    .join(", ");

  // 1. Try real Gemini LLM if API key is configured
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "your_gemini_api_key_here") {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

      const prompt = `
        You are Pebble AI, an expense detection assistant inside a group travel chat.
        Group members: ${memberList || "Aarav (@aarav), Ananya (@ananya), Rohan (@rohan), Kabir (@kabir)"}.
        Analyze this message (which may be in English or Hinglish): "${messageText}"
        Rules:
        1. If the message asks a specific person(s) to pay or splits only for specific person(s) (e.g., "sirf ananya 400 kar dena", "rohan tum 200 rupees aur kar dena taxi ke"), return ONLY that person's handle (e.g. ["@rohan"]) in participantHandles. Do NOT include all group members.
        2. Only include all group members if the message implies splitting among everyone (e.g., "sab split kar lo", "split between all 4", "dinner bill 1800").
        3. Clean up the note into a short, readable title (e.g., "Taxi fare").
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detected: { type: Type.BOOLEAN },
              amount: { type: Type.NUMBER },
              note: { type: Type.STRING },
              participantHandles: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["detected", "amount", "note", "participantHandles"],
          },
        },
      });

      const parsed = JSON.parse(response.text);
      console.log("✅ Gemini AI Parsed:", parsed);

      return {
        detected: Boolean(parsed.detected && parsed.amount > 0),
        amount: parsed.amount || 0,
        note: parsed.note || messageText.slice(0, 45),
        suggestedSplitCount: parsed.participantHandles?.length || tripMembers.length || 2,
        participantHandles: parsed.participantHandles || [],
      };
    } catch (error) {
      console.error("❌ Gemini API Error:", error.message);
    }
  } else {
    console.warn("⚠️ GEMINI_API_KEY missing or default in .env");
  }

  // 2. Smart Fallback (checks if specific member names are mentioned)
  const amountRegex = /(?:₹|rs\.?|inr)\s?([\d,]+)|([\d,]+)\s?(?:rupees|rs|bucks)/i;
  const match = messageText.match(amountRegex);
  if (!match) {
    return { detected: false, amount: 0, note: "", suggestedSplitCount: 0, participantHandles: [] };
  }

  const amount = parseFloat((match[1] || match[2]).replace(/,/g, ""));
  const lowerText = messageText.toLowerCase();

  // Check if specific person(s) are named in the message
  const knownUsers = [
    { name: "aarav", handle: "@aarav" },
    { name: "ananya", handle: "@ananya" },
    { name: "rohan", handle: "@rohan" },
    { name: "kabir", handle: "@kabir" },
  ];
  const mentioned = knownUsers
    .filter((u) => lowerText.includes(u.name))
    .map((u) => u.handle);

  const finalHandles =
    mentioned.length > 0
      ? mentioned
      : tripMembers.length > 0
      ? tripMembers.map((m) => m.handle)
      : ["@aarav", "@ananya", "@rohan", "@kabir"];

  return {
    detected: amount > 0,
    amount,
    note: messageText.length > 45 ? `${messageText.slice(0, 42)}...` : messageText,
    suggestedSplitCount: finalHandles.length,
    participantHandles: finalHandles,
  };
};