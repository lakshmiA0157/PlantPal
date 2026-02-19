import { getPlantByName } from '@/lib/data';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { PartyPopper, Home } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function RewardPage({ params }: { params: { slug: string } }) {
  const plant = await getPlantByName(params.slug);

  if (!plant) {
    notFound();
  }

  const rewardImage = PlaceHolderImages.find((img) => img.id === 'reward-badge');

  return (
    <div className="container mx-auto max-w-md flex items-center justify-center min-h-[60vh]">
      <Card className="text-center shadow-2xl animate-in fade-in-50 zoom-in-90 duration-500">
        <CardHeader className="items-center">
            <div className="p-4 bg-green-100 rounded-full">
                <PartyPopper className="h-10 w-10 text-primary" />
            </div>
          <CardTitle className="text-3xl font-bold font-headline mt-4">Great Job!</CardTitle>
          <CardDescription>
            You've taken great care of your {plant.plantName}.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {rewardImage && (
            <div className="relative h-40 w-40">
              <Image
                src={rewardImage.imageUrl}
                alt={rewardImage.description}
                width={160}
                height={160}
                className="rounded-full object-cover"
                data-ai-hint={rewardImage.imageHint}
              />
            </div>
          )}
          <p className="text-lg font-medium text-green-700">
            Your {plant.plantName} is happy! 🌱
          </p>
          <Button asChild className="mt-4">
            <Link href="/dashboard">
              <Home className="mr-2 h-4 w-4" /> Go Home
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
