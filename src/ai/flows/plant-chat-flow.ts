'use server';
/**
 * @fileOverview A general-purpose AI assistant for answering plant-related questions.
 *
 * - plantChat - A function that handles a user's question about a specific plant.
 * - PlantChatInput - The input type for the plantChat function.
 * - PlantChatOutput - The return type for the plantChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PlantChatInputSchema = z.object({
  plantName: z.string().describe('The name of the plant the user is asking about.'),
  question: z.string().describe("The user's question about the plant."),
});
export type PlantChatInput = z.infer<typeof PlantChatInputSchema>;

const PlantChatOutputSchema = z.string().describe("A helpful, conversational answer to the user's question.");
export type PlantChatOutput = z.infer<typeof PlantChatOutputSchema>;

export async function plantChat(input: PlantChatInput): Promise<PlantChatOutput> {
  return plantChatFlow(input);
}

const plantChatPrompt = ai.definePrompt({
  name: 'plantChatPrompt',
  input: {schema: PlantChatInputSchema},
  output: {schema: PlantChatOutputSchema},
  prompt: `You are a friendly and knowledgeable gardening expert. The user is asking about their '{{plantName}}' plant.

Answer the user's question clearly and concisely.

Only answer questions related to gardening, plants, and plant care. If the question is not about gardening, politely decline to answer.

User's question: "{{question}}"`,
});

const plantChatFlow = ai.defineFlow(
  {
    name: 'plantChatFlow',
    inputSchema: PlantChatInputSchema,
    outputSchema: PlantChatOutputSchema,
  },
  async (input) => {
    const {output} = await plantChatPrompt(input);
    return output!;
  }
);
