'use server';
/**
 * @fileOverview An AI assistant that provides personalized plant care advice based on current sensor readings and plant requirements.
 *
 * - aiPoweredPlantCareAdvisor - A function that handles the plant care advice process.
 * - AiPoweredPlantCareAdvisorInput - The input type for the aiPoweredPlantCareAdvisor function.
 * - AiPoweredPlantCareAdvisorOutput - The return type for the aiPoweredPlantCareAdvisor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiPoweredPlantCareAdvisorInputSchema = z.object({
  plantName: z.string().describe('The name of the plant (e.g., "Tomato").'),
  detectedIssues: z.array(z.string()).describe('A list of problems detected by comparing sensor data with ideal conditions.'),
  // The following fields are for context, but the main logic is driven by detectedIssues.
  requiredWaterPerDayMl: z.number().describe('Required water per day for the plant in ml.'),
  lightExposure: z.string().describe('Required light exposure for the plant (e.g., "high", "medium", "low").'),
  soilType: z.string().describe('Recommended soil type for the plant (e.g., "Loamy").'),
  idealAirHumidityRange: z.string().describe('Ideal air humidity range for the plant (e.g., "50% – 70%").'),
  idealTemperatureRange: z.string().describe('Ideal temperature range for the plant (e.g., "20°C – 25°C").'),
  idealSoilMoistureRange: z.string().describe('Ideal soil moisture range for the plant (e.g., "60% – 80%").'),
  currentSoilMoisture: z.number().describe('Current soil moisture percentage (0-100%).'),
  currentTemperature: z.number().describe('Current temperature in Celsius.'),
  currentAirHumidity: z.number().describe('Current air humidity percentage (0-100%).'),
  waterGivenTodayMl: z.number().describe('Amount of water given to the plant today in ml.'),
  lightExposureTodayHours: z.number().describe('Hours of light exposure the plant received today.'),
  status: z.enum(['ON', 'OFF']).describe('The health status of the plant based on overall conditions ("ON" for healthy, "OFF" for needs attention).')
});
export type AiPoweredPlantCareAdvisorInput = z.infer<typeof AiPoweredPlantCareAdvisorInputSchema>;

const AiPoweredPlantCareAdvisorOutputSchema = z.string().describe('Personalized, easy-to-understand advice or positive feedback for the plant owner.');
export type AiPoweredPlantCareAdvisorOutput = z.infer<typeof AiPoweredPlantCareAdvisorOutputSchema>;

export async function aiPoweredPlantCareAdvisor(input: AiPoweredPlantCareAdvisorInput): Promise<AiPoweredPlantCareAdvisorOutput> {
  return aiPoweredPlantCareAdvisorFlow(input);
}

const plantCareAdvicePrompt = ai.definePrompt({
  name: 'plantCareAdvicePrompt',
  input: {schema: AiPoweredPlantCareAdvisorInputSchema},
  output: {schema: AiPoweredPlantCareAdvisorOutputSchema},
  prompt: `You are a friendly, supportive, and beginner-friendly AI assistant for smart gardening. Your goal is to help a plant owner understand how to care for their "{{plantName}}" plant using very simple language, like explaining to a child.\n\nThe application has already identified the following issues based on the data provided:\n{{#each detectedIssues}}\n- {{this}}\n{{/each}}\n\nYour task is to combine these points into a single, encouraging, and easy-to-understand message. Explain what's wrong and provide clear, simple steps to fix it. Focus only on the provided issues.\n\nExample:\nIf the issue is "Your Tomato was given 300ml of water, but it needs 600ml daily. It needs 300ml more water.", you could say something like: "Your tomato is a little thirsty! It needs about 600ml of water each day, and it looks like it only got 300ml. Giving it another 300ml will make it very happy."\n\n- Your response must be plant-specific for "{{plantName}}".\n- Use simple words and a supportive tone.\n- Do not make up information or suggest things not related to the provided issues.\n- Your advice should be actionable and easy to follow.\n- Do not generate any text or content outside of the advice itself.`
});

const aiPoweredPlantCareAdvisorFlow = ai.defineFlow(
  {
    name: 'aiPoweredPlantCareAdvisorFlow',
    inputSchema: AiPoweredPlantCareAdvisorInputSchema,
    outputSchema: AiPoweredPlantCareAdvisorOutputSchema,
  },
  async (input) => {
    // If there are no detected issues, return a positive feedback message without calling the LLM.
    if (input.status === 'ON' || input.detectedIssues.length === 0) {
      return `Great job! Your ${input.plantName} is happy and all its conditions are perfect. Keep up the excellent work! 🌱`;
    }
    const {output} = await plantCareAdvicePrompt(input);
    return output!;
  }
);
