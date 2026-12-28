import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';

const schema = z
  .object({
    motDePasse: z.string().min(8, 'Au moins 8 caractères'),
    confirmation: z.string().min(1, 'Veuillez confirmer le mot de passe'),
  })
  .refine((data) => data.motDePasse === data.confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmation'],
  });

type FormData = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      await api.post('/auth/reset-password', { token, motDePasse: data.motDePasse });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch {
      setError('Le lien est invalide ou a expiré.');
    }
  };

  if (success) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-card bg-card p-8 text-center border border-line">
          <h1 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Mot de passe réinitialisé</h1>
          <p className="mt-2 text-ink-soft">Vous allez être redirigé vers la page de connexion.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-card bg-card p-8 border border-line">
        <h1 className="text-center font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Réinitialiser le mot de passe</h1>
        {error && <div className="rounded-control bg-danger-soft p-3 text-sm text-danger" role="alert">{error}</div>}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
          <div>
            <label htmlFor="motDePasse" className="block text-sm font-medium text-ink">Nouveau mot de passe</label>
            <input
              id="motDePasse"
              type="password"
              {...register('motDePasse')}
              className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
            />
            {errors.motDePasse && <p className="mt-1 text-sm text-danger">{errors.motDePasse.message}</p>}
          </div>
          <div>
            <label htmlFor="confirmation" className="block text-sm font-medium text-ink">Confirmation</label>
            <input
              id="confirmation"
              type="password"
              {...register('confirmation')}
              className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
            />
            {errors.confirmation && <p className="mt-1 text-sm text-danger">{errors.confirmation.message}</p>}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full"
          >
            {isSubmitting ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
      </div>
    </div>
  );
}
