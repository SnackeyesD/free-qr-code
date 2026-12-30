import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const registerSchema = z
  .object({
    nom: z.string().min(1, 'Nom requis'),
    email: z.string().email('Email invalide'),
    motDePasse: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    confirmation: z.string().min(1, 'Veuillez confirmer le mot de passe'),
    consentementMarketing: z.boolean(),
  })
  .refine((data) => data.motDePasse === data.confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmation'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      consentementMarketing: false,
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setError(null);
    try {
      const input = { nom: data.nom, email: data.email, motDePasse: data.motDePasse, consentementMarketing: data.consentementMarketing };
      await registerUser(input);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError('Impossible de créer le compte. Veuillez vérifier vos informations.');
    }
  };

  if (success) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-card bg-card p-8 text-center border border-line">
          <h1 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Compte créé !</h1>
          <p className="mt-2 text-ink-soft">
            Un email de confirmation vous a été envoyé. Vous allez être redirigé vers la page de connexion.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-card bg-card p-8 border border-line">
        <div>
          <h1 className="text-center font-display text-3xl font-semibold text-ink tracking-[-0.02em]">
            Créer un compte gratuit
          </h1>
        </div>

        {error && (
          <div className="rounded-control bg-danger-soft p-3 text-sm text-danger" role="alert">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label htmlFor="nom" className="block text-sm font-medium text-ink">
              Nom
            </label>
            <input
              id="nom"
              type="text"
              autoComplete="name"
              {...register('nom')}
              className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
              aria-invalid={errors.nom ? 'true' : 'false'}
              aria-describedby={errors.nom ? 'nom-error' : undefined}
            />
            {errors.nom && (
              <p id="nom-error" className="mt-1 text-sm text-danger">
                {errors.nom.message}
              </p>
            )}
          </div>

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
              autoComplete="new-password"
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

          <div>
            <label htmlFor="confirmation" className="block text-sm font-medium text-ink">
              Confirmation du mot de passe
            </label>
            <input
              id="confirmation"
              type="password"
              autoComplete="new-password"
              {...register('confirmation')}
              className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
              aria-invalid={errors.confirmation ? 'true' : 'false'}
              aria-describedby={errors.confirmation ? 'confirmation-error' : undefined}
            />
            {errors.confirmation && (
              <p id="confirmation-error" className="mt-1 text-sm text-danger">
                {errors.confirmation.message}
              </p>
            )}
          </div>

          <div className="flex items-start gap-2">
            <input
              id="consentementMarketing"
              type="checkbox"
              {...register('consentementMarketing')}
              className="mt-1 h-4 w-4 rounded border-ink-mute text-signal-deep"
            />
            <label htmlFor="consentementMarketing" className="text-sm text-ink">
              J'accepte de recevoir les emails marketing (optionnel — vous pouvez changer d'avis à tout moment dans les paramètres)
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full"
          >
            {isSubmitting ? 'Inscription…' : "S'inscrire"}
          </button>
        </form>

        <p className="text-center text-sm text-ink-soft">
          Déjà un compte ?{' '}
          <Link to="/login" className="font-medium text-signal-deep hover:text-ink">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
