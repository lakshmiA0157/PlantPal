'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getAvailablePlants, getPlantByName, Plant } from '@/lib/data';
import { usePlant } from '@/context/PlantContext';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Sprout } from 'lucide-react';

export default function AddPlantPage() {
  const [availablePlants, setAvailablePlants] = useState<string[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<string>('');
  const [selectedPlantData, setSelectedPlantData] = useState<Plant | null>(null);
  const router = useRouter();
  const { addPlant, isPlantAdded } = usePlant();

  useEffect(() => {
    async function loadPlants() {
      const plants = await getAvailablePlants();
      setAvailablePlants(plants);
    }
    loadPlants();
  }, []);

  const handleSelectChange = async (plantName: string) => {
    setSelectedPlant(plantName);
    const data = await getPlantByName(plantName);
    setSelectedPlantData(data || null);
  };
  
  const handleViewInstructions = () => {
    if (selectedPlant) {
      addPlant(selectedPlant);
      router.push(`/dashboard/plant/${selectedPlant.toLowerCase()}`);
    }
  };

  const plantImage = PlaceHolderImages.find(p => p.id === selectedPlant.toLowerCase());
  const plantAlreadyAdded = selectedPlant && isPlantAdded(selectedPlant);

  return (
    <div className="container mx-auto max-w-2xl">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold font-headline text-center">Add a New Plant</CardTitle>
          <CardDescription className="text-center">
            Select a plant from the list to add it to your garden.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <Select onValueChange={handleSelectChange} value={selectedPlant}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a plant..." />
            </SelectTrigger>
            <SelectContent>
              {availablePlants.map((plant) => (
                <SelectItem key={plant} value={plant}>
                  {plant}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedPlantData && (
            <div className="w-full p-6 border rounded-lg bg-background flex flex-col items-center gap-4 animate-in fade-in-50 duration-500">
                {plantImage && (
                    <div className='relative w-full h-48 rounded-md overflow-hidden'>
                        <Image src={plantImage.imageUrl} alt={plantImage.description} fill className="object-cover" data-ai-hint={plantImage.imageHint} />
                    </div>
                )}
                <h3 className="text-2xl font-bold font-headline">{selectedPlantData.plantName}</h3>
                <p className="text-center text-muted-foreground">
                    Get ready to learn how to care for your new {selectedPlantData.plantName.toLowerCase()}!
                </p>
            </div>
          )}

           {plantAlreadyAdded && (
            <Alert variant="destructive" className="w-full">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Already in your garden</AlertTitle>
              <AlertDescription>
                You have already added a {selectedPlant} to your garden.
              </AlertDescription>
            </Alert>
          )}

        </CardContent>
        <CardFooter>
          <Button
            onClick={handleViewInstructions}
            disabled={!selectedPlant || plantAlreadyAdded}
            className="w-full"
          >
            <Sprout className="mr-2 h-4 w-4" /> View Instructions
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
