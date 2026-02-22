import { NextResponse } from 'next/server';
import { z } from 'zod';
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

    const issues: string[] = [];

    // 1. Water check
    if (userInput.waterGivenTodayMl < plantData.waterMinMl) {
        const needed = plantData.waterMinMl - userInput.waterGivenTodayMl;
        issues.push(`Your ${plantName} needs more water. You gave ${userInput.waterGivenTodayMl}ml, but it needs at least ${plantData.waterMinMl}ml. Please add ${needed}ml more.`);
    } else if (userInput.waterGivenTodayMl > plantData.waterMaxMl) {
        const excess = userInput.waterGivenTodayMl - plantData.waterMaxMl;
        issues.push(`Your ${plantName} has been overwatered. You gave ${userInput.waterGivenTodayMl}ml, but it only needs up to ${plantData.waterMaxMl}ml. That's ${excess}ml too much.`);
    }

    // 2. Light check
    if (userInput.lightExposureTodayHours < plantData.lightMinHours) {
        issues.push(`Your ${plantName} needs more sunlight. It received ${userInput.lightExposureTodayHours} hours of light, but requires at least ${plantData.lightMinHours} hours.`);
    } else if (userInput.lightExposureTodayHours > plantData.lightMaxHours) {
        issues.push(`Your ${plantName} might be getting too much direct sunlight. It received ${userInput.lightExposureTodayHours} hours, while the recommended maximum is ${plantData.lightMaxHours} hours.`);
    }

    // 3. Soil Moisture check
    if (userInput.currentSoilMoisture < plantData.soilMoistureMinPct) {
        issues.push(`The soil is too dry. Current moisture is ${userInput.currentSoilMoisture}%, which is below the ideal minimum of ${plantData.soilMoistureMinPct}%.`);
    } else if (userInput.currentSoilMoisture > plantData.soilMoistureMaxPct) {
        issues.push(`The soil is too wet. Current moisture is ${userInput.currentSoilMoisture}%, which is above the ideal maximum of ${plantData.soilMoistureMaxPct}%.`);
    }
    
    // 4. Temperature check
    if (userInput.currentTemperature < plantData.temperatureMinC) {
        issues.push(`The temperature is too low. It's currently ${userInput.currentTemperature}°C, but your ${plantName} prefers a minimum of ${plantData.temperatureMinC}°C.`);
    } else if (userInput.currentTemperature > plantData.temperatureMaxC) {
        issues.push(`The temperature is too high. It's currently ${userInput.currentTemperature}°C, but your ${plantName} prefers a maximum of ${plantData.temperatureMaxC}°C.`);
    }

    // 5. Air Humidity check
    if (userInput.currentAirHumidity < plantData.humidityMinPct) {
        issues.push(`The air is too dry. Current humidity is ${userInput.currentAirHumidity}%, which is below the ideal minimum of ${plantData.humidityMinPct}%.`);
    } else if (userInput.currentAirHumidity > plantData.humidityMaxPct) {
        issues.push(`The air is too humid. Current humidity is ${userInput.currentAirHumidity}%, which is above the ideal maximum of ${plantData.humidityMaxPct}%.`);
    }

    const status = issues.length === 0 ? 'ON' : 'OFF';

    if (status === 'ON') {
      return NextResponse.json({ message: "🌱 Great job! All values match the plant requirements. Your plant is healthy. Keep doing the same routine.", error: false });
    }

    const finalMessage = "Here are some issues to address:\n- " + issues.join('\n- ');
    return NextResponse.json({ message: finalMessage, error: false });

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
