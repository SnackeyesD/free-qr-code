import { useEffect, useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSettings } from '@/hooks/useSettings';

const profileSchema = z.object({
  nom: z.string().min(1, 'Le nom est requis'),
  consentementMarketing: z.boolean(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    ancienMotDePasse: z.string().min(1, 'L\'ancien mot de passe est requis'),
    nouveauMotDePasse: z.string().min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères'),
    confirmation: z.string().min(1, 'Veuillez confirmer le nouveau mot de passe'),
  })
  .refine((data) => data.nouveauMotDePasse === data.confirmation, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmation'],
  });

type PasswordFormData = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user, isLoading, isSaving, error, success, update, refresh, clearMessages } = useSettings();

  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    reset: resetProfile,
    formState: { errors: profileErrors, isDirty: isProfileDirty },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      nom: user?.nom ?? '',
      consentementMarketing: user?.consentementMarketing ?? false,
    },
  });

  useEffect(() => {
    if (user) {
      resetProfile({
        nom: user.nom,
        consentementMarketing: user.consentementMarketing,
      });
    }
  }, [user, resetProfile]);

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      ancienMotDePasse: '',
      nouveauMotDePasse: '',
      confirmation: '',
    },
  });

  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  const onSubmitProfile = async (data: ProfileFormData) => {
    clearMessages();
    await update({
      nom: data.nom,
      consentementMarketing: data.consentementMarketing,
    });
  };

  const onSubmitPassword = async (data: PasswordFormData) => {
    clearMessages();
    
    await update({
      ancienMotDePasse: data.ancienMotDePasse,
      nouveauMotDePasse: data.nouveauMotDePasse,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-3xl font-semibold text-ink tracking-[-0.02em]">Paramètres</h2>
          <p className="mt-2 text-ink-soft">Gérez vos informations de profil et la sécurité de votre compte.</p>
        </div>
      </div>

      {success && (
        <div className="rounded-control bg-valid-soft p-4 text-sm text-valid" role="status">
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-control bg-danger-soft p-4 text-sm text-danger" role="alert">
          {error}
          <button
            type="button"
            onClick={() => void refresh()}
            className="ml-2 font-semibold underline hover:text-ink"
          >
            Réessayer
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-ink-soft">Chargement…</p>
        </div>
      ) : (
        <>
          <div className="rounded-card bg-card border border-line">
            <div className="border-b border-line">
              <nav aria-label="Paramètres" className="-mb-px flex space-x-8 px-6">
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                    activeTab === 'profile'
                      ? 'border-ink text-signal-deep'
                      : 'border-transparent text-ink-soft hover:border-ink hover:text-ink'
                  }`}
                >
                  Profil
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('password')}
                  className={`whitespace-nowrap border-b-2 px-1 py-4 text-sm font-medium ${
                    activeTab === 'password'
                      ? 'border-ink text-signal-deep'
                      : 'border-transparent text-ink-soft hover:border-ink hover:text-ink'
                  }`}
                >
                  Mot de passe
                </button>
              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'profile' && (
                <form onSubmit={handleSubmitProfile(onSubmitProfile)} className="space-y-6" noValidate>
                  <div>
                    <label htmlFor="nom" className="block text-sm font-medium text-ink">
                      Nom
                    </label>
                    <input
                      id="nom"
                      type="text"
                      autoComplete="name"
                      {...registerProfile('nom')}
                      className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                      aria-invalid={profileErrors.nom ? 'true' : 'false'}
                      aria-describedby={profileErrors.nom ? 'nom-error' : undefined}
                    />
                    {profileErrors.nom && (
                      <p id="nom-error" className="mt-1 text-sm text-danger">
                        {profileErrors.nom.message}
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
                      value={user?.email ?? ''}
                      readOnly
                      className="mt-1 block w-full rounded-control border border-ink-mute bg-paper px-3 py-2 text-sm text-ink-soft"
                    />
                    <p className="mt-1 text-xs text-ink-soft">L'email ne peut pas être modifié.</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      id="consentementMarketing"
                      type="checkbox"
                      {...registerProfile('consentementMarketing')}
                      className="mt-1 h-4 w-4 rounded border-ink-mute text-signal-deep"
                    />
                    <label htmlFor="consentementMarketing" className="text-sm text-ink">
                      J'accepte de recevoir les emails marketing
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={isSaving || !isProfileDirty}
                      className="rounded-control bg-signal px-4 py-2 text-sm font-semibold text-white hover:bg-signal-deep disabled:opacity-50"
                    >
                      {isSaving ? 'Enregistrement…' : 'Sauvegarder le profil'}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'password' && (
                <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-6" noValidate>
                  <div>
                    <label htmlFor="ancienMotDePasse" className="block text-sm font-medium text-ink">
                      Ancien mot de passe
                    </label>
                    <input
                      id="ancienMotDePasse"
                      type="password"
                      autoComplete="current-password"
                      {...registerPassword('ancienMotDePasse')}
                      className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                      aria-invalid={passwordErrors.ancienMotDePasse ? 'true' : 'false'}
                      aria-describedby={passwordErrors.ancienMotDePasse ? 'ancien-error' : undefined}
                    />
                    {passwordErrors.ancienMotDePasse && (
                      <p id="ancien-error" className="mt-1 text-sm text-danger">
                        {passwordErrors.ancienMotDePasse.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="nouveauMotDePasse" className="block text-sm font-medium text-ink">
                      Nouveau mot de passe
                    </label>
                    <input
                      id="nouveauMotDePasse"
                      type="password"
                      autoComplete="new-password"
                      {...registerPassword('nouveauMotDePasse')}
                      className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                      aria-invalid={passwordErrors.nouveauMotDePasse ? 'true' : 'false'}
                      aria-describedby={passwordErrors.nouveauMotDePasse ? 'nouveau-error' : undefined}
                    />
                    {passwordErrors.nouveauMotDePasse && (
                      <p id="nouveau-error" className="mt-1 text-sm text-danger">
                        {passwordErrors.nouveauMotDePasse.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="confirmation" className="block text-sm font-medium text-ink">
                      Confirmation du nouveau mot de passe
                    </label>
                    <input
                      id="confirmation"
                      type="password"
                      autoComplete="new-password"
                      {...registerPassword('confirmation')}
                      className="mt-1 block w-full rounded-control border border-ink-mute px-3 py-2 text-sm focus:border-signal-deep"
                      aria-invalid={passwordErrors.confirmation ? 'true' : 'false'}
                      aria-describedby={passwordErrors.confirmation ? 'confirmation-error' : undefined}
                    />
                    {passwordErrors.confirmation && (
                      <p id="confirmation-error" className="mt-1 text-sm text-danger">
                        {passwordErrors.confirmation.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="rounded-control bg-signal px-4 py-2 text-sm font-semibold text-white hover:bg-signal-deep disabled:opacity-50"
                    >
                      {isSaving ? 'Enregistrement…' : 'Mettre à jour le mot de passe'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
