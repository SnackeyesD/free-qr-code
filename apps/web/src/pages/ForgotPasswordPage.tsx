import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';

const schema = z.object({
  email: z.string().email('Email invalide'),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      await api.post('/auth/forgot-password', data);
      setSubmitted(true);
    } catch {
      setError("Impossible d'envoyer la demande. Veuillez réessayer.");
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-card bg-card p-8 text-center border border-line">
          <h1 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Email envoyé</h1>
          <p className="mt-2 text-ink-soft">
            Si un compte existe avec cet email, vous recevrez un lien de réinitialisation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-card bg-card p-8 border border-line">
        <h1 className="text-center font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Mot de passe oublié</h1>
        {error && <div className="rounded-control bg-danger-soft p-3 text-sm text-danger" role="alert">{error}</div>}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-ink">Email</label>
            <input
              id="email"
              type="email"
              {...register('email')}
              className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
            />
            {errors.email && <p className="mt-1 text-sm text-danger">{errors.email.message}</p>}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full"
          >
            {isSubmitting ? 'Envoi…' : 'Envoyer le lien'}
          </button>
        </form>
        <p className="text-center text-sm text-ink-soft">
          <Link to="/login" className="font-medium text-signal-deep hover:text-ink">
            Retour à la connexion
          </Link>
        </p>
      </div>
    </div>
  );
}
