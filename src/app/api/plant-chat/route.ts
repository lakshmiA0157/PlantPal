import { NextResponse } from 'next/server';
import { z } from 'zod';
import { plantChat } from '@/ai/flows/plant-chat-flow';

const chatSchema = z.object({
  plantName: z.string(),
  question: z.string(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedFields = chatSchema.safeParse(body);

    if (!validatedFields.success) {
      return NextResponse.json(
        {
          message: 'Invalid input. Please provide a plant name and a question.',
          error: true,
        },
        { status: 400 }
      );
    }

    try {
      const answer = await plantChat(validatedFields.data);
      return NextResponse.json({ message: answer, error: false });
    } catch (aiError) {
      console.error("AI chat failed:", aiError);
      return NextResponse.json({ message: "Sorry, I couldn't process that question right now.", error: true }, { status: 500 });
    }

  } catch (error) {
    console.error('Error in plant-chat API:', error);
    return NextResponse.json(
      {
        message: 'Sorry, I had trouble with the chat. Please try again later.',
        error: true,
      },
      { status: 500 }
    );
  }
}
