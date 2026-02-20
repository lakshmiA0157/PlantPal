'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Leaf, Loader2 } from 'lucide-react';
import RegisterForm from '@/components/auth/RegisterForm';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getSession } from '@/lib/auth';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const registerImage = PlaceHolderImages.find((img) => img.id === 'login-hero');
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      router.push('/dashboard');
    } else {
      setLoading(false);
    }
  }, [router]);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 text-2xl font-bold font-headline text-primary"
            >
              <Leaf className="h-7 w-7" />
              PlantPal
            </Link>
            <h1 className="text-3xl font-bold mt-4 font-headline">
              Create an Account
            </h1>
            <p className="text-balance text-muted-foreground">
              Enter your information to get started
            </p>
          </div>
          <RegisterForm />
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/" className="underline text-primary font-medium">
              Login
            </Link>
          </div>
        </div>
      </div>
      <div className="hidden bg-muted lg:block relative">
        {registerImage && (
          <Image
            src={registerImage.imageUrl}
            alt={registerImage.description}
            fill
            className="object-cover dark:brightness-[0.7]"
            data-ai-hint={registerImage.imageHint}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent" />
        <div className="absolute bottom-10 left-10 text-white">
          <h2 className="text-4xl font-bold font-headline">
            A greener thumb is just a click away.
          </h2>
          <p className="text-lg mt-2 max-w-lg">
            Join our community of smart gardeners.
          </p>
        </div>
      </div>
    </div>
  );
}
