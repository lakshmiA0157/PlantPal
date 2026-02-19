import { NextResponse } from 'next/server';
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

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedFields = adviceSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        {
          message: 'Invalid input. Please check the values you entered.',
          error: true,
        },
        { status: 400 }
      );
    }

    const { plantName, ...userInput } = validatedFields.data;

    const plantData = await getPlantByName(plantName);

    if (!plantData) {
      return NextResponse.json(
        { message: 'Could not find data for this plant.', error: true },
        { status: 404 }
      );
    }
    
    const aiInput = {
      ...plantData,
      ...userInput,
    };

    const advice = await aiPoweredPlantCareAdvisor(aiInput);

    return NextResponse.json({ message: advice, error: false });
  } catch (error) {
    console.error('Error in plant-advice API:', error);
    return NextResponse.json(
      {
        message: 'Sorry, I had trouble getting advice. Please try again later.',
        error: true,
      },
      { status: 500 }
    );
  }
}
