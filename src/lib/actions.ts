'use server';

import { z } from 'zod';
import { aiPoweredPlantCareAdvisor } from '@/ai/flows/ai-powered-plant-care-advisor-flow';
import { getPlantByName } from '@/lib/data';

const adviceSchema = z.object({
  plantName: z.string(),
  currentSoilMoisture: z.coerce.number(),
  currentTemperature: z.coerce.number(),
  currentAirHumidity: z.coerce.number(),
  waterGivenTodayMl: z.coerce.number(),
  lightExposureTodayHours: z.coerce.number(),
});

type AdviceState = {
  message?: string | null;
  error?: boolean;
};

export async function getPlantCareAdvice(
  prevState: AdviceState,
  formData: FormData
): Promise<AdviceState> {
  const validatedFields = adviceSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      message: 'Invalid input. Please check the values you entered.',
      error: true,
    };
  }
  
  const { plantName, ...userInput } = validatedFields.data;

  try {
    const plantData = await getPlantByName(plantName);

    if (!plantData) {
      return { message: 'Could not find data for this plant.', error: true };
    }
    
    const aiInput = {
      ...plantData,
      ...userInput,
    };

    const advice = await aiPoweredPlantCareAdvisor(aiInput);

    return { message: advice, error: false };
  } catch (error) {
    console.error('Error getting AI advice:', error);
    return {
      message: 'Sorry, I had trouble getting advice. Please try again later.',
      error: true,
    };
  }
}
