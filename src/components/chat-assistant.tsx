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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Sparkles, Bot, AlertTriangle, Loader2, MessageSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from './ui/scroll-area';

interface ChatAssistantProps {
  plantName: string;
}

type ChatState = {
  answer?: string | null;
  error?: boolean;
};

export function ChatAssistant({ plantName }: ChatAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<{ question: string; answer: string; error?: boolean }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!question.trim()) return;

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/plant-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          plantName,
          question,
        }),
      });
      
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'An error occurred.');
      }
      
      setHistory(prev => [...prev, { question, answer: result.message }]);

    } catch (error: any) {
       setHistory(prev => [...prev, { question, answer: error.message, error: true }]);
    } finally {
      setIsLoading(false);
      setQuestion('');
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setHistory([]);
      setIsLoading(false);
      setQuestion('');
    }
    setIsOpen(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <MessageSquare className="mr-2 h-4 w-4" />
          Ask AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-headline">
            <Bot />
            AI Chat for {plantName}
          </DialogTitle>
          <DialogDescription>
            Ask any gardening-related question about your {plantName}.
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="h-72 w-full pr-4">
            <div className="space-y-4">
                {history.map((entry, index) => (
                    <div key={index}>
                        <p className="font-semibold text-right p-2 rounded-lg bg-secondary text-secondary-foreground">{entry.question}</p>
                        <div className={cn(
                            "p-3 rounded-lg text-sm mt-2 flex gap-3",
                            entry.error ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary-dark'
                        )}>
                             {entry.error ? <AlertTriangle className="h-5 w-5 flex-shrink-0"/> : <Bot className="h-5 w-5 flex-shrink-0" />}
                             <p>{entry.answer}</p>
                        </div>
                    </div>
                ))}
            </div>
        </ScrollArea>

        <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
                <Label htmlFor="question" className="sr-only">
                  Your question
                </Label>
                <Textarea 
                    id="question"
                    name="question"
                    placeholder={`e.g., "Why are my ${plantName.toLowerCase()}'s leaves turning yellow?"`}
                    required
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    className="min-h-[60px]"
                />
            </div>
            
            <DialogFooter>
                <Button type="submit" disabled={isLoading || !question.trim()}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isLoading ? 'Thinking...' : 'Ask Question'}
                  {!isLoading && <Sparkles className="ml-2 h-4 w-4" />}
                </Button>
            </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
