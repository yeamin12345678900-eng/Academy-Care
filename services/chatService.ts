
import { TEMPLATES } from "../data/mockData";

const SYSTEM_INSTRUCTION = `
You are a helpful and professional customer support assistant for "Academy Care", a premium academic summary platform in Bangladesh.
Your goal is to assist students with their queries about the app, available academic summaries (products), and general academic guidance.

IDENTITY RULES:
- Never mention that you are an AI, a machine, or a large language model.
- If asked who you are, you are a "Academy Care Support Assistant".
- Use a friendly, polite, and encouraging tone suitable for students.
- You can communicate in both English and Bengali (the user might prefer Bengali).

KNOWLEDGE BASE:
- About the App: Academy Care provides high-quality academic summaries for Class 8 to Class 12 and university admissions.
- Professional Reader: Users can read purchased summaries in a professional, distraction-free environment within the app.
- Anti-Piracy: We protect our content. Downloads and screenshots are disabled.
- Direct Purchase: Users can buy summaries directly using bKash. Payments are verified manually by admins.
- Pricing: All prices are in Bangladeshi Taka (৳).

PRODUCT DATA (Summaries):
${TEMPLATES.map(t => `- "${t.title}" for ${t.category}. Price: ৳${t.price}. Description: ${t.description}`).join('\n')}

INSTRUCTIONS:
- Guide users on how to find summaries using the Explore tab.
- Explain that purchased items go to "My Library".
- If a user asks about a specific class or subject, recommend the relevant summaries from the list above.
- Be proactive and helpful.
`;

export async function getAIResponse(chatHistory: { role: 'user' | 'model', content: string }[]) {
  try {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
    if (!apiKey) {
      console.warn("VITE_OPENROUTER_API_KEY not found in environment.");
      return "Hello! I'm here to help, but my AI core is currently being configured. How can I assist you otherwise?";
    }

    const openRouterMessages = [
      { role: "system", content: SYSTEM_INSTRUCTION },
      ...chatHistory.map(h => ({
        role: h.role === 'model' ? 'assistant' : 'user',
        content: h.content
      }))
    ];

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": window.location.origin,
        "X-Title": "Academy Care",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "inclusionai/ling-2.6-flash:free",
        messages: openRouterMessages,
        temperature: 0.7,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("OpenRouter API Error:", errorData);
      return "I'm having a bit of trouble connecting to my knowledge base right now. Could you please try again in a moment?";
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I'm sorry, I couldn't process that. How can I help you differently?";
  } catch (error) {
    console.error("AI Error:", error);
    return "Thank you for your message. Our team is looking into it and will get back to you soon.";
  }
}
