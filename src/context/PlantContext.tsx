'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { getSession, User } from '@/lib/auth';

interface PlantContextType {
  userPlants: string[];
  addPlant: (plantName: string) => void;
  isPlantAdded: (plantName: string) => boolean;
}

const PlantContext = createContext<PlantContextType | undefined>(undefined);

export function PlantProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userPlants, setUserPlants] = useState<string[]>([]);

  useEffect(() => {
    setUser(getSession());
  }, []);

  useEffect(() => {
    if (user && user.email) {
      const storedPlants = localStorage.getItem(`plants_${user.email}`);
      if (storedPlants) {
        setUserPlants(JSON.parse(storedPlants));
      } else {
        setUserPlants([]);
      }
    } else {
       setUserPlants([]);
    }
  }, [user]);

  const addPlant = (plantName: string) => {
    const currentUser = getSession();
    if (currentUser && currentUser.email && !userPlants.includes(plantName) && userPlants.length < 5) {
      const newPlants = [...userPlants, plantName];
      setUserPlants(newPlants);
      localStorage.setItem(`plants_${currentUser.email}`, JSON.stringify(newPlants));
    }
  };

  const isPlantAdded = (plantName: string) => {
    return userPlants.includes(plantName);
  }

  return (
    <PlantContext.Provider value={{ userPlants, addPlant, isPlantAdded }}>
      {children}
    </PlantContext.Provider>
  );
}

export function usePlant() {
  const context = useContext(PlantContext);
  if (context === undefined) {
    throw new Error('usePlant must be used within a PlantProvider');
  }
  return context;
}
