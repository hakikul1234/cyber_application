import { LoginForm } from '@/components/auth/login-form';
import { Logo } from '@/components/icons';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="flex flex-col items-center gap-4 text-center mb-8">
        <Logo className="h-16 w-16 text-primary neon-glow" />
        <h1 className="text-4xl font-bold font-headline text-primary neon-glow">
          CyberWatch Enforcement
        </h1>
        <p className="text-muted-foreground max-w-md">
          Authorized personel login. This system is monitored.
        </p>
      </div>
      <LoginForm />
    </main>
  );
}
