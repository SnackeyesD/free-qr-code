import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  motDePasse: z.string().min(1, 'Mot de passe requis'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setError(null);
    try {
      await login(data);
    } catch (err) {
      setError('Identifiants invalides ou compte non vérifié.');
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-card bg-card p-8 border border-line">
        <div>
          <h1 className="text-center font-display text-3xl font-semibold text-ink tracking-[-0.02em]">
            Se connecter
          </h1>
        </div>

        {error && (
          <div className="rounded-control bg-danger-soft p-3 text-sm text-danger" role="alert">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email')}
              className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-sm text-danger">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="motDePasse" className="block text-sm font-medium text-ink">
              Mot de passe
            </label>
            <input
              id="motDePasse"
              type="password"
              autoComplete="current-password"
              {...register('motDePasse')}
              className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
              aria-invalid={errors.motDePasse ? 'true' : 'false'}
              aria-describedby={errors.motDePasse ? 'password-error' : undefined}
            />
            {errors.motDePasse && (
              <p id="password-error" className="mt-1 text-sm text-danger">
                {errors.motDePasse.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded border-ink-mute text-signal-deep" />
              Se souvenir de moi
            </label>
            <Link to="/forgot-password" className="font-medium text-signal-deep hover:text-ink">
              Mot de passe oublié ?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full"
          >
            {isSubmitting ? 'Connexion…' : 'Connexion'}
          </button>
        </form>

        <p className="text-center text-sm text-ink-soft">
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-medium text-signal-deep hover:text-ink">
            S'inscrire
          </Link>
        </p>
      </div>
    </div>
  );
}
