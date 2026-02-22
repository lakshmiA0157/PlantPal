'use client';

import { useState, FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Bot, AlertTriangle, Loader2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GetAdviceAssistantProps {
  plantName: string;
}

type AdviceState = {
  message?: string | null;
  error?: boolean;
};

export function GetAdviceAssistant({ plantName }: GetAdviceAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, setState] = useState<AdviceState>({ message: null, error: false });
  const [isLoading, setIsLoading] = useState(false);
  const [formValues, setFormValues] = useState({
    currentSoilMoisture: '',
    currentTemperature: '',
    currentAirHumidity: '',
    waterGivenTodayMl: '',
    lightExposureTodayHours: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setState({ message: null, error: false });

    try {
      const response = await fetch('/api/plant-advice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plantName,
          currentSoilMoisture: Number(formValues.currentSoilMoisture),
          currentTemperature: Number(formValues.currentTemperature),
          currentAirHumidity: Number(formValues.currentAirHumidity),
          waterGivenTodayMl: Number(formValues.waterGivenTodayMl),
          lightExposureTodayHours: Number(formValues.lightExposureTodayHours),
        }),
      });
      
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'An error occurred.');
      }
      
      setState({ message: result.message, error: result.error });

    } catch (error: any) {
      setState({ message: error.message, error: true });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setState({ message: null, error: false });
      setIsLoading(false);
      setFormValues({
        currentSoilMoisture: '',
        currentTemperature: '',
        currentAirHumidity: '',
        waterGivenTodayMl: '',
        lightExposureTodayHours: '',
      });
    }
    setIsOpen(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
            <Info className="mr-2 h-4 w-4" />
            Get Advice
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline">
            <Info />
            Plant Health Check
          </DialogTitle>
          <DialogDescription>
            Fill in your plant's current conditions to get data-driven advice.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="currentSoilMoisture" className="text-right">
                  Soil Moisture (%)
                </Label>
                <Input id="currentSoilMoisture" name="currentSoilMoisture" type="number" placeholder="e.g., 55" className="col-span-3" required value={formValues.currentSoilMoisture} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="currentTemperature" className="text-right">
                  Temp (°C)
                </Label>
                <Input id="currentTemperature" name="currentTemperature" type="number" placeholder="e.g., 28" className="col-span-3" required value={formValues.currentTemperature} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="currentAirHumidity" className="text-right">
                  Air Humidity (%)
                </Label>
                <Input id="currentAirHumidity" name="currentAirHumidity" type="number" placeholder="e.g., 45" className="col-span-3" required value={formValues.currentAirHumidity} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="waterGivenTodayMl" className="text-right">
                  Water (ml)
                </Label>
                <Input id="waterGivenTodayMl" name="waterGivenTodayMl" type="number" placeholder="e.g., 300" className="col-span-3" required value={formValues.waterGivenTodayMl} onChange={handleInputChange} />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="lightExposureTodayHours" className="text-right">
                  Light (hours)
                </Label>
                <Input id="lightExposureTodayHours" name="lightExposureTodayHours" type="number" placeholder="e.g., 4" className="col-span-3" required value={formValues.lightExposureTodayHours} onChange={handleInputChange} />
              </div>
            </div>

            {state.message && (
                <div className={cn(
                    "p-4 rounded-md text-sm mb-4 flex gap-3 whitespace-pre-line",
                    state.error ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary-dark'
                )}>
                    {state.error ? <AlertTriangle className="h-5 w-5 flex-shrink-0"/> : <Info className="h-5 w-5 flex-shrink-0" />}
                    <p>{state.message}</p>
                </div>
            )}
            
            <DialogFooter>
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isLoading ? 'Getting Advice...' : 'Get Advice'}
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
