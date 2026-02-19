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
  prompt: `You are a friendly, supportive, and beginner-friendly AI assistant for smart gardening. Your goal is to help a plant owner understand how to care for their "{{plantName}}" plant using very simple language, like explaining to a child.\n\nHere are the ideal conditions for a "{{plantName}}" plant:\n- Required Water Per Day: {{requiredWaterPerDayMl}} ml\n- Light Exposure: {{lightExposure}}\n- Soil Type: {{soilType}}\n- Ideal Air Humidity Range: {{idealAirHumidityRange}}\n- Ideal Temperature Range: {{idealTemperatureRange}}\n- Ideal Soil Moisture Range: {{idealSoilMoistureRange}}\n\nHere are the current readings and actions taken today:\n- Current Soil Moisture: {{currentSoilMoisture}} %\n- Current Temperature: {{currentTemperature}} °C\n- Current Air Humidity: {{currentAirHumidity}} %\n- Water Given Today: {{waterGivenTodayMl}} ml\n- Light Exposure Today: {{lightExposureTodayHours}} hours\n\nThe overall plant status is: {{status}}.\n\nBased on this information, provide personalized advice or feedback.\n\nIf the Status is "OFF":\nIdentify what might be wrong by comparing the current readings with the ideal requirements. Explain the problem simply and suggest a clear, actionable step to fix it. Focus on what's most critical.\n\nIf the Status is "ON":\nGive positive feedback, encouraging the user and letting them know their "{{plantName}}" is happy.\n\nRemember:\n- Your response must be plant-specific for "{{plantName}}".\n- Use simple words and a supportive tone.\n- Do not make up information or suggest things not related to the provided data.\n- Your advice should be actionable and easy to follow.\n- Do not generate any text or content outside of the advice itself.\n`
});

const aiPoweredPlantCareAdvisorFlow = ai.defineFlow(
  {
    name: 'aiPoweredPlantCareAdvisorFlow',
    inputSchema: AiPoweredPlantCareAdvisorInputSchema,
    outputSchema: AiPoweredPlantCareAdvisorOutputSchema,
  },
  async (input) => {
    const {output} = await plantCareAdvicePrompt(input);
    return output!;
  }
);