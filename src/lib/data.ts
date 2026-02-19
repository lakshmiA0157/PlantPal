'use server';

import fs from 'fs';
import path from 'path';

export interface Plant {
  plantName: string;
  requiredWaterPerDayMl: number;
  lightExposure: string;
  soilType: string;
  idealAirHumidityRange: string;
  idealTemperatureRange: string;
  idealSoilMoistureRange: string;
  currentSoilMoisture: number;
  currentTemperature: number;
  currentAirHumidity: number;
  waterGivenTodayMl: number;
  lightExposureTodayHours: number;
  status: 'ON' | 'OFF';
}

// A simple CSV parser
function parseCSV(csv: string): Plant[] {
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  
  const result: Plant[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // Handle quoted commas
    const obj: any = {};
    for (let j = 0; j < headers.length; j++) {
      let value: string | number = values[j].trim().replace(/"/g, '');
      const numValue = Number(value);
      if (!isNaN(numValue) && value !== '') {
        value = numValue;
      }
      const key = headers[j].replace(/_([a-z])/g, g => g[1].toUpperCase());
      obj[key] = value;
    }
    result.push(obj as Plant);
  }
  return result;
}

let plantDataCache: Plant[] | null = null;

function getPlantData(): Plant[] {
  if (plantDataCache) {
    return plantDataCache;
  }
  
  try {
    const csvFilePath = path.join(process.cwd(), 'src', 'data', 'plant_data.csv');
    const csvData = fs.readFileSync(csvFilePath, 'utf-8');
    plantDataCache = parseCSV(csvData);
    return plantDataCache;
  } catch (error) {
    console.error("Error reading or parsing CSV file:", error);
    return [];
  }
}

export async function getAllPlants(): Promise<Plant[]> {
  return getPlantData();
}

export async function getPlantByName(name: string): Promise<Plant | undefined> {
  const plants = getPlantData();
  return plants.find(p => p.plantName.toLowerCase() === name.toLowerCase());
}

export async function getAvailablePlants(): Promise<string[]> {
    const plants = getPlantData();
    return plants.map(p => p.plantName);
}
