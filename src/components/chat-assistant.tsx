'use client';

import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';
import Link from 'next/link';

interface ChatAssistantProps {
  plantName: string;
}

export function ChatAssistant({ plantName }: ChatAssistantProps) {
  return (
    <Button asChild variant="outline">
      <Link href="https://gemini.google.com" target="_blank">
        <MessageSquare className="mr-2 h-4 w-4" />
        Ask AI
      </Link>
    </Button>
  );
}
