'use client';
import { Button } from '@/components/ui/button';
import { getSession, User } from '@/lib/auth';
import { usePlant } from '@/context/PlantContext';
import { getAllPlants, Plant } from '@/lib/data';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PlantCard } from '@/components/plant-card';
import { PlusCircle, Sprout } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const { userPlants } = usePlant();
  const [allPlantsData, setAllPlantsData] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getSession());
    async function fetchPlants() {
      const plants = await getAllPlants();
      setAllPlantsData(plants);
      setLoading(false);
    }
    fetchPlants();
  }, []);

  const addedPlantsData = allPlantsData.filter(p => userPlants.includes(p.plantName));

  return (
    <div className="container mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold font-headline">
          Welcome, {user?.name || 'Gardener'}!
        </h1>
        <Button asChild>
          <Link href="/dashboard/add-plant">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Plant
          </Link>
        </Button>
      </div>

      <div>
        <h2 className="text-2xl font-semibold font-headline mb-4">Your Garden</h2>
        {loading ? (
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <div className="h-64 bg-muted rounded-lg animate-pulse"></div>
                <div className="h-64 bg-muted rounded-lg animate-pulse"></div>
            </div>
        ) : addedPlantsData.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {addedPlantsData.map((plant) => (
              <PlantCard key={plant.plantName} plant={plant} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <Sprout className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-muted-foreground">Your garden is empty</h3>
            <p className="mt-1 text-sm text-muted-foreground">Add a plant to get started.</p>
            <Button asChild className="mt-6">
                <Link href="/dashboard/add-plant">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Your First Plant
                </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
