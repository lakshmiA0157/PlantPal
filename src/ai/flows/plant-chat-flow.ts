'use server';
/**
 * @fileOverview A general-purpose AI assistant for answering plant-related questions.
 * This feature is currently disabled.
 */

export type PlantChatInput = { plantName: string; question: string };
export type PlantChatOutput = string;

export async function plantChat(input: PlantChatInput): Promise<PlantChatOutput> {
  console.log("plantChat called, but AI is disabled.");
  return "Sorry, the AI chat feature is not available.";
}
