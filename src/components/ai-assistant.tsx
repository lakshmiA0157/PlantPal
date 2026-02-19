'use client';

import { useFormState } from 'react-dom';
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
import { getPlantCareAdvice } from '@/lib/actions';
import { Sparkles, Bot, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { cn } from '@/lib/utils';

interface AiAssistantProps {
  plantName: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Getting Advice...' : 'Get Advice'}
      <Sparkles className="ml-2 h-4 w-4" />
    </Button>
  );
}


export function AiAssistant({ plantName }: AiAssistantProps) {
  const initialState = { message: null, error: false };
  const [state, dispatch] = useFormState(getPlantCareAdvice, initialState);
  const [isOpen, setIsOpen] = useState(false);
  
  useEffect(() => {
    if(state.message) {
      // The form submission is complete and we have a message.
      // We could potentially close the dialog here or show a success state.
    }
  }, [state]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Need Help?</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline">
            <Bot />
            AI Plant Assistant
          </DialogTitle>
          <DialogDescription>
            Fill in your plant's current conditions to get personalized advice.
          </DialogDescription>
        </DialogHeader>
        <form action={dispatch}>
            <input type="hidden" name="plantName" value={plantName} />
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="currentSoilMoisture" className="text-right">
                  Soil Moisture
                </Label>
                <Input id="currentSoilMoisture" name="currentSoilMoisture" type="number" placeholder="e.g., 55" className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="currentTemperature" className="text-right">
                  Temperature
                </Label>
                <Input id="currentTemperature" name="currentTemperature" type="number" placeholder="e.g., 28" className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="currentAirHumidity" className="text-right">
                  Air Humidity
                </Label>
                <Input id="currentAirHumidity" name="currentAirHumidity" type="number" placeholder="e.g., 45" className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="waterGivenTodayMl" className="text-right">
                  Water Given
                </Label>
                <Input id="waterGivenTodayMl" name="waterGivenTodayMl" type="number" placeholder="e.g., 300" className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="lightExposureTodayHours" className="text-right">
                  Light Exposure
                </Label>
                <Input id="lightExposureTodayHours" name="lightExposureTodayHours" type="number" placeholder="e.g., 4" className="col-span-3" required />
              </div>
            </div>

            {state.message && (
                <div className={cn(
                    "p-4 rounded-md text-sm mb-4 flex gap-3",
                    state.error ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary-dark'
                )}>
                    {state.error ? <AlertTriangle className="h-5 w-5 flex-shrink-0"/> : <Bot className="h-5 w-5 flex-shrink-0" />}
                    <p>{state.message}</p>
                </div>
            )}
            
            <DialogFooter>
                <SubmitButton />
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
