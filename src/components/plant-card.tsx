import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { Plant } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight } from 'lucide-react';

interface PlantCardProps {
  plant: Plant;
}

export function PlantCard({ plant }: PlantCardProps) {
  const plantImage = PlaceHolderImages.find(
    (img) => img.id === plant.plantName.toLowerCase()
  );

  const isHealthy = plant.status === 'ON';

  return (
    <Card className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-0 relative h-48">
        {plantImage && (
          <Image
            src={plantImage.imageUrl}
            alt={plantImage.description}
            fill
            className="object-cover"
            data-ai-hint={plantImage.imageHint}
          />
        )}
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-xl font-headline mb-2">{plant.plantName}</CardTitle>
        <div className="flex items-center gap-2">
            <span>Status:</span>
            <Badge variant={isHealthy ? 'default' : 'destructive'} className={cn(isHealthy ? 'bg-green-600' : '')}>
                {isHealthy ? 'Healthy' : 'Needs Attention'}
            </Badge>
        </div>
      </CardContent>
      <CardFooter className="p-4 bg-secondary/30">
        <Button asChild className="w-full">
          <Link href={`/dashboard/plant/${plant.plantName.toLowerCase()}`}>
            View Instructions <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
