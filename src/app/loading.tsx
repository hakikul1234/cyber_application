import { Logo } from '@/components/icons';

export default function Loading() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50">
      <Logo className="h-24 w-24 text-primary animate-pulse neon-glow" />
      <p className="mt-4 text-lg text-muted-foreground font-headline animate-pulse">
        Loading System Interface...
      </p>
    </div>
  );
}
