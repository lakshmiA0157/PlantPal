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

// Helper to parse range strings like "50% - 70%" or "20°C – 25°C"
const parseRange = (range: string): { min: number; max: number } | null => {
  const numbers = range.match(/-?\d+(\.\d+)?/g);
  if (numbers && numbers.length >= 2) {
    return { min: parseFloat(numbers[0]), max: parseFloat(numbers[1]) };
  }
  return null;
};

// Helper to map light exposure strings to minimum required hours
const getRequiredLightHours = (exposure: string): number => {
    switch (exposure.toLowerCase()) {
        case 'high':
            return 6;
        case 'medium':
            return 4;
        case 'low':
            return 2;
        default:
            return 0;
    }
}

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

    const issues: string[] = [];

    // 1. Water check
    if (userInput.waterGivenTodayMl < plantData.requiredWaterPerDayMl) {
      const needed = plantData.requiredWaterPerDayMl - userInput.waterGivenTodayMl;
      issues.push(
        `Your ${plantName} was given ${userInput.waterGivenTodayMl}ml of water, but it needs ${plantData.requiredWaterPerDayMl}ml daily. It needs ${needed}ml more water.`
      );
    }

    // 2. Light check
    const requiredHours = getRequiredLightHours(plantData.lightExposure);
    if (userInput.lightExposureTodayHours < requiredHours) {
        issues.push(
            `Your ${plantName} received ${userInput.lightExposureTodayHours} hours of light, but it needs at least ${requiredHours} hours of ${plantData.lightExposure} sunlight.`
        )
    }

    // 3. Soil Moisture check
    const soilMoistureRange = parseRange(plantData.idealSoilMoistureRange);
    if (soilMoistureRange && (userInput.currentSoilMoisture < soilMoistureRange.min || userInput.currentSoilMoisture > soilMoistureRange.max)) {
        const comparison = userInput.currentSoilMoisture < soilMoistureRange.min ? 'below' : 'above';
        issues.push(
            `The current soil moisture is ${userInput.currentSoilMoisture}%, which is ${comparison} the ideal range of ${plantData.idealSoilMoistureRange}.`
        )
    }
    
    // 4. Temperature check
    const tempRange = parseRange(plantData.idealTemperatureRange);
    if (tempRange && (userInput.currentTemperature < tempRange.min || userInput.currentTemperature > tempRange.max)) {
        const comparison = userInput.currentTemperature < tempRange.min ? 'below' : 'above';
        issues.push(
            `The current temperature is ${userInput.currentTemperature}°C, which is ${comparison} the ideal range of ${plantData.idealTemperatureRange}.`
        )
    }

    // 5. Air Humidity check
    const humidityRange = parseRange(plantData.idealAirHumidityRange);
    if (humidityRange && (userInput.currentAirHumidity < humidityRange.min || userInput.currentAirHumidity > humidityRange.max)) {
        const comparison = userInput.currentAirHumidity < humidityRange.min ? 'below' : 'above';
        issues.push(
            `The current air humidity is ${userInput.currentAirHumidity}%, which is ${comparison} the ideal range of ${plantData.idealAirHumidityRange}.`
        )
    }

    const status = issues.length === 0 ? 'ON' : 'OFF';

    if (status === 'ON') {
      return NextResponse.json({ message: "Good job! Your plant's conditions are perfect. Keep it up! 🌱", error: false });
    }

    // If there are issues, use AI to create a friendly message
    try {
        const aiInput = {
            ...plantData,
            ...userInput,
            status: 'OFF', // Status is determined by our logic
            detectedIssues: issues,
        };
        const advice = await aiPoweredPlantCareAdvisor(aiInput);
        return NextResponse.json({ message: advice, error: false });
    } catch(aiError) {
        console.error("AI advisor failed, returning data-driven advice:", aiError);
        // Fallback to simple data-driven message if AI fails
        const fallbackMessage = "Here are some issues with your plant's care: \n- " + issues.join('\n- ');
        return NextResponse.json({ message: fallbackMessage, error: false });
    }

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
