
import { GoogleGenAI } from "@google/genai";
import { Deal, Contact } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const generateDealSummary = async (deal: Deal, contact: Contact | undefined): Promise<string> => {
    if (!process.env.API_KEY) {
        return "Error: API key is not configured. Please set the API_KEY environment variable.";
    }
    if (!deal || !contact) {
        return "Error: Missing deal or contact information.";
    }

    const prompt = `
        You are a CRM assistant. Generate a concise, professional summary for the following sales deal.
        The summary should be suitable for a quick overview in a management meeting.
        Highlight the key aspects of the deal.

        Deal Information:
        - Deal Name: ${deal.name}
        - Value: $${deal.value.toLocaleString()}
        - Stage: ${deal.stage}
        - Expected Close Date: ${deal.closeDate}
        - Contact Name: ${contact.name}
        - Contact Company: ${contact.company}
        - Contact Email: ${contact.email}
        - Notes: ${deal.notes || "No notes provided."}

        Generate the summary below:
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.5,
                topP: 1,
                topK: 32,
            }
        });

        return response.text;
    } catch (error) {
        console.error("Error generating deal summary with Gemini:", error);
        if (error instanceof Error) {
            return `An error occurred while generating the summary: ${error.message}`;
        }
        return "An unknown error occurred while generating the summary.";
    }
};
