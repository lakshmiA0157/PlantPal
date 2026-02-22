import { getPlantByName } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Droplets, Sun, Thermometer, Wind, Sprout as SoilIcon, CheckCircle, MessageSquare } from 'lucide-react';
import { GetAdviceAssistant } from '@/components/get-advice-assistant';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ChatAssistant } from '@/components/chat-assistant';

export default async function PlantInstructionPage({ params }: { params: { slug: string } }) {
  const plant = await getPlantByName(params.slug);

  if (!plant) {
    notFound();
  }

  const plantImage = PlaceHolderImages.find(p => p.id === plant.plantName.toLowerCase());

  const instructions = [
    { icon: Droplets, label: "Water", value: `Give ${plant.waterMinMl} - ${plant.waterMaxMl} ml water every day` },
    { icon: Sun, label: "Sunlight", value: `Needs ${plant.lightMinHours} - ${plant.lightMaxHours} hours of sunlight` },
    { icon: SoilIcon, label: "Soil", value: `${plant.soilType} soil works best` },
    { icon: Wind, label: "Air Humidity", value: `Likes air humidity between ${plant.humidityMinPct}% - ${plant.humidityMaxPct}%` },
    { icon: Thermometer, label: "Temperature", value: `Prefers temperatures from ${plant.temperatureMinC}°C - ${plant.temperatureMaxC}°C` },
    { icon: SoilIcon, label: "Soil Moisture", value: `Ideal soil moisture is ${plant.soilMoistureMinPct}% - ${plant.soilMoistureMaxPct}%` },
  ];

  return (
    <div className="container mx-auto max-w-4xl">
      <Card className="overflow-hidden shadow-xl">
        {plantImage && (
          <div className="relative h-64 w-full">
            <Image
              src={plantImage.imageUrl}
              alt={plantImage.description}
              fill
              className="object-cover"
              data-ai-hint={plantImage.imageHint}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6">
                <h1 className="text-4xl font-bold text-white font-headline">{plant.plantName} Care Guide</h1>
                <p className="text-lg text-white/90 mt-1">Simple steps to a happy plant.</p>
            </div>
          </div>
        )}
        <CardContent className="p-6">
            <ul className="space-y-4">
                {instructions.map((item, index) => (
                    <li key={index} className="flex items-start gap-4">
                        <div className="flex-shrink-0 bg-primary/10 text-primary rounded-full h-10 w-10 flex items-center justify-center">
                            <item.icon className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">{item.label}</h3>
                            <p className="text-muted-foreground">{item.value}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </CardContent>
        <Separator />
        <CardFooter className="p-6 flex flex-col sm:flex-row justify-between items-center gap-4 bg-secondary/30">
          <p className="text-sm text-muted-foreground">Need guidance? Check your plant's status or ask our AI.</p>
          <div className="flex gap-4">
            <GetAdviceAssistant plantName={plant.plantName} />
            <ChatAssistant plantName={plant.plantName} />
            <Button asChild>
              <Link href={`/dashboard/plant/${params.slug}/reward`}>
                <CheckCircle className="mr-2 h-4 w-4" /> Done
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
