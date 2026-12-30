import { createContext, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero, PrimaryLink, SectionHeading } from '@/components/brand';
import { DOCS_API } from '@/i18n/docsApi';
import { useLangue, type Langue } from '@/i18n/langue';
import type { DocApi, OperationDoc, Schema } from '@/lib/openapi';

interface Contexte {
  doc: DocApi;
  t: (typeof DOCS_API)[Langue];
}

const DocContexte = createContext<Contexte | null>(null);

function useDoc(): Contexte {
  const valeur = useContext(DocContexte);
  if (!valeur) throw new Error('DocContexte absent');
  return valeur;
}

function Code({ children, etiquette }: { children: string; etiquette: string }) {
  const { t } = useDoc();
  const [copie, setCopie] = useState(false);

  async function copier() {
    try {
      await navigator.clipboard.writeText(children);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2000);
    } catch {
      setCopie(false);
    }
  }

  return (
    <div className="on-ink overflow-hidden rounded-control">
      <div className="flex items-center justify-between border-b border-paper/15 pl-4 pr-1">
        <span className="font-data text-xs text-paper/75">{etiquette}</span>
        <button
          type="button"
          onClick={() => void copier()}
          className="min-h-[44px] rounded-control px-3 text-sm font-semibold text-paper transition-colors hover:text-signature"
        >
          <span aria-live="polite">{copie ? t.copie : t.copier}</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={etiquette} className="overflow-x-auto p-4 font-data text-[13px] leading-6">
        <code className="font-data">{children}</code>
      </pre>
    </div>
  );
}

/** Rend les `extraits` d'une description. */
function Texte({ children }: { children: string }) {
  return (
    <>
      {children.split('`').map((morceau, i) =>
        i % 2 ? (
          <code key={i} className="rounded-tag bg-paper-deep px-1 font-data text-[0.88em] text-ink [overflow-wrap:anywhere]">
            {morceau}
          </code>
        ) : (
          morceau
        ),
      )}
    </>
  );
}

function Champ({ nom, schema, requis, profondeur }: { nom: string; schema: Schema; requis?: boolean; profondeur: number }) {
  const { doc, t } = useDoc();
  const description = schema.description ?? doc.resoudre(schema).description;
  const notes = doc.contraintes(schema);
  const enfants = profondeur < 3 ? doc.champs(schema) : [];
  return (
    <li className="border-t border-line py-3 first:border-t-0">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <code className="font-data text-sm font-semibold [overflow-wrap:anywhere]">{nom}</code>
        <span className="text-sm text-ink-soft">{doc.nomType(schema)}</span>
        {requis && <span className="text-sm font-semibold text-signal-deep">{t.requis}</span>}
      </p>
      {description && <p className="mt-1 text-sm leading-6 text-ink-soft">{description}</p>}
      {notes.length > 0 && <p className="mt-1 text-sm leading-6 text-ink-soft [overflow-wrap:anywhere]">{notes.join(', ')}</p>}
      {enfants.length > 0 && (
        <ul className="mt-2 border-l border-line-strong pl-4">
          {enfants.map((c) => (
            <Champ key={c.nom} {...c} profondeur={profondeur + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-[15px] font-semibold">{titre}</h4>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function acces(op: OperationDoc, sansCompte: string): string {
  if (op['x-permission']) return op['x-permission'];
  if (op.security.length === 0) return sansCompte;
  return op.security[0].cookieRefresh ? 'cookie' : 'session';
}

function Operation({ op }: { op: OperationDoc }) {
  const { doc, t } = useDoc();
  const corps = op.requestBody?.content['application/json'].schema;
  const reponses = Object.entries(op.responses);
  const succes = reponses.find(([code]) => code.startsWith('2'))![1];
  const typesSucces = Object.keys(succes.content ?? {});
  const schemaSucces = succes.content?.['application/json']?.schema;
  const champsSucces = schemaSucces ? doc.champs(schemaSucces) : [];

  return (
    <details id={op.operationId} className="group scroll-mt-20 border-t border-line last:border-b">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 py-4 transition-colors hover:text-signal-deep [&::-webkit-details-marker]:hidden">
        <span className="w-14 shrink-0 font-data text-sm font-semibold text-signal-deep">{op.methode}</span>
        <h3 className="min-w-0 flex-1 basis-52 font-semibold">{op.summary}</h3>
        <code className="w-full font-data text-sm text-ink-soft [overflow-wrap:anywhere] sm:w-auto">{op.chemin}</code>
        <span aria-hidden="true" className="hidden font-data text-lg leading-none sm:block">
          <span className="group-open:hidden">+</span>
          <span className="hidden group-open:inline">−</span>
        </span>
      </summary>
      <div className="grid gap-8 pb-8 pt-2 xl:grid-cols-2">
        <div className="min-w-0 space-y-6">
          {op.description && (
            <p className="leading-7 text-ink-soft">
              <Texte>{op.description}</Texte>
            </p>
          )}
          <p className="text-sm">
            {t.acces} <span className="tag">{acces(op, t.sansCompte)}</span>
          </p>
          {op.parameters && (
            <Bloc titre={t.parametres}>
              <ul>
                {op.parameters.map((p) => (
                  <Champ
                    key={p.name}
                    nom={p.in === 'path' ? `{${p.name}}` : p.name}
                    schema={{ ...p.schema, description: p.description ?? p.schema.description }}
                    requis={p.required}
                    profondeur={3}
                  />
                ))}
              </ul>
            </Bloc>
          )}
          {corps && (
            <Bloc titre={t.corps}>
              <ul>
                {doc.champs(corps).map((c) => (
                  <Champ key={c.nom} {...c} profondeur={0} />
                ))}
              </ul>
            </Bloc>
          )}
        </div>
        <div className="min-w-0 space-y-6">
          <Code etiquette={`${op.methode} ${op.chemin}`}>{doc.exempleCurl(op)}</Code>
          <Bloc titre={t.reponses}>
            <ul className="space-y-2 text-sm leading-6">
              {reponses.map(([code, r]) => (
                <li key={code} className="flex gap-3">
                  <span className={`font-data font-semibold ${code < '400' ? 'text-valid' : 'text-danger'}`}>{code}</span>
                  <span className="text-ink-soft">
                    {r.description}
                    {code === '200' && !schemaSucces && typesSucces.length > 0 && ` (${typesSucces.join(', ')})`}
                  </span>
                </li>
              ))}
            </ul>
          </Bloc>
          {champsSucces.length > 0 && (
            <Bloc titre={doc.resoudre(schemaSucces!).type === 'array' ? t.champsListe : t.champs}>
              <ul>
                {champsSucces.map((c) => (
                  <Champ key={c.nom} nom={c.nom} schema={c.schema} profondeur={1} />
                ))}
              </ul>
            </Bloc>
          )}
        </div>
      </div>
    </details>
  );
}

/** Ouvre l'opération visée par l'ancre (#creerQRCode). */
function useAncreOuverte() {
  useEffect(() => {
    function ouvrir() {
      const cible = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (cible instanceof HTMLDetailsElement) cible.open = true;
      cible?.scrollIntoView();
    }
    if (window.location.hash) ouvrir();
    window.addEventListener('hashchange', ouvrir);
    return () => window.removeEventListener('hashchange', ouvrir);
  }, []);
}

const TITRE_GUIDE = 'font-display text-2xl font-semibold tracking-[-0.015em]';

/** Page commune : `ApiDocsFr` et `ApiDocsEn` fournissent chacune leur contrat. */
export function ApiDocs({ doc }: { doc: DocApi }) {
  useAncreOuverte();
  const { langue, vers } = useLangue();
  const t = DOCS_API[langue];

  return (
    <DocContexte.Provider value={{ doc, t }}>
      <PageHero
        eyebrow={t.hero.eyebrow}
        title={t.hero.titre}
        intro={t.hero.intro}
      >
        <PrimaryLink to="/dashboard/api-keys">{t.hero.cta}</PrimaryLink>
        <a href={t.fichier} className="text-link">
          {t.hero.lien}
        </a>
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading title={t.etapesTitre} />
        <ol className="mt-10 space-y-10">
          {t.etapes(doc.API_URL).map((etape, i) => (
            <li key={etape.titre} className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
              <div>
                <h3 className="text-lg font-semibold">
                  {i + 1}. {etape.titre}
                </h3>
                <p className="mt-2 leading-7 text-ink-soft">{etape.texte}</p>
              </div>
              <Code etiquette={i === 0 ? t.terminal : t.requete}>{etape.code}</Code>
            </li>
          ))}
        </ol>
      </section>

      {t.glossaire && (
        <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-6 lg:px-8 lg:pb-20">
          <h2 id="glossary" className={`scroll-mt-24 ${TITRE_GUIDE}`}>{t.glossaire.titre}</h2>
          <p className="mt-4 max-w-2xl leading-7 text-ink-soft">{t.glossaire.texte}</p>
          <dl className="mt-6 grid gap-x-12 sm:grid-cols-2">
            {t.glossaire.mots.map(([mot, sens]) => (
              <div key={mot} className="flex flex-wrap items-baseline gap-x-4 border-t border-line py-3">
                <dt className="font-data text-sm font-semibold [overflow-wrap:anywhere]">{mot}</dt>
                <dd className="text-sm leading-6 text-ink-soft">{sens}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="border-y border-line bg-card">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <h2 id="authentification-par-cle" className={TITRE_GUIDE}>{t.cles.titre}</h2>
            <p className="mt-4 leading-7 text-ink-soft">
              {t.cles.avant} <code className="font-data text-sm text-ink">X-API-Key</code>{t.cles.apres}
            </p>
            <dl className="mt-6">
              {t.permissions.map(([nom, effet]) => (
                <div key={nom} className="border-t border-line py-3">
                  <dt className="font-data text-sm font-semibold">{nom}</dt>
                  <dd className="mt-1 text-sm leading-6 text-ink-soft">{effet}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 leading-7 text-ink-soft">
              {t.cles.sessionAvant}{' '}
              <code className="font-data text-sm text-ink">accessToken</code> {t.cles.sessionMilieu}{' '}
              <a href="#connexion" className="font-semibold underline decoration-signal underline-offset-4">{t.cles.connexion}</a>{t.cles.sessionApres}
            </p>
          </div>
          <div>
            <h2 id="erreurs" className={TITRE_GUIDE}>{t.erreurs.titre}</h2>
            <p className="mt-4 leading-7 text-ink-soft">
              {t.erreurs.avant} <code className="font-data text-sm text-ink">requestId</code> {t.erreurs.apres}
            </p>
            <dl className="mt-6">
              {t.statuts.map(([code, sens]) => (
                <div key={code} className="flex gap-4 border-t border-line py-3">
                  <dt className="font-data text-sm font-semibold text-danger">{code}</dt>
                  <dd className="text-sm leading-6 text-ink-soft">{sens}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 leading-7 text-ink-soft">
              {t.erreurs.limite}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:py-20">
        <nav aria-label={t.sections} className="mb-12 lg:mb-0">
          <ul className="flex flex-wrap gap-x-5 lg:sticky lg:top-24 lg:block">
            {doc.GROUPES.map((g) => (
              <li key={g.id}>
                <a href={`#${g.id}`} className="inline-flex min-h-[44px] items-center text-[15px] text-ink-soft transition-colors hover:text-signal-deep">
                  {g.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-16">
          {doc.GROUPES.map((g) => (
            <section key={g.id} aria-labelledby={g.id}>
              <h2 id={g.id} className="scroll-mt-24 font-display text-3xl font-semibold tracking-[-0.02em]">{g.name}</h2>
              <p className="mb-6 mt-3 max-w-2xl leading-7 text-ink-soft">{g.description}</p>
              {g.operations.map((op) => (
                <Operation key={op.operationId} op={op} />
              ))}
            </section>
          ))}
          <p className="leading-7 text-ink-soft">
            {t.question}{' '}
            <a
              href="https://github.com/SnackeyesD/free-qr-code/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink underline decoration-signal underline-offset-4"
            >
              {t.ticket}
            </a>{' '}
            {t.ou}{' '}
            <Link to={vers('/features')} className="font-semibold text-ink underline decoration-signal underline-offset-4">{t.fonctionnalites}</Link>.
          </p>
        </div>
      </div>
    </DocContexte.Provider>
  );
}
