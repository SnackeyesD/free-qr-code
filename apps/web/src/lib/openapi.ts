import { MOTS_SCHEMA } from '@/i18n/docsApi';
import type { Langue } from '@/i18n/langue';

/** Sous-ensemble d'OpenAPI 3.0 produit par apps/api/src/openapi/document.ts. */
export interface Schema {
  $ref?: string;
  type?: string;
  format?: string;
  description?: string;
  enum?: unknown[];
  default?: unknown;
  nullable?: boolean;
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  additionalProperties?: Schema | boolean;
  anyOf?: Schema[];
  oneOf?: Schema[];
  allOf?: Schema[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  pattern?: string;
}

export interface Parametre {
  name: string;
  in: 'path' | 'query';
  required: boolean;
  description?: string;
  schema: Schema;
}

interface Reponse {
  description: string;
  content?: Record<string, { schema: Schema }>;
}

export interface OperationDoc {
  methode: string;
  chemin: string;
  operationId: string;
  tags: string[];
  summary: string;
  description?: string;
  security: Array<Record<string, string[]>>;
  'x-permission'?: string;
  parameters?: Parametre[];
  requestBody?: { content: { 'application/json': { schema: Schema; example?: unknown } } };
  responses: Record<string, Reponse>;
}

interface Spec {
  servers: Array<{ url: string }>;
  tags: Array<{ name: string; description: string }>;
  paths: Record<string, Record<string, Omit<OperationDoc, 'methode' | 'chemin'>>>;
  components: { schemas: Record<string, Schema> };
}

export type DocApi = ReturnType<typeof creerDoc>;

/** Lecture du contrat OpenAPI dans une langue. */
export function creerDoc(document: unknown, langue: Langue) {
  const spec = document as Spec;
  const mots = MOTS_SCHEMA[langue];

  const API_URL = spec.servers[0].url;

  const operations: OperationDoc[] = Object.entries(spec.paths).flatMap(([chemin, methodes]) =>
    Object.entries(methodes).map(([methode, op]) => ({ ...op, methode: methode.toUpperCase(), chemin })),
  );

  const GROUPES = spec.tags.map((tag) => ({
    ...tag,
    id: tag.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-'),
    operations: operations.filter((op) => op.tags[0] === tag.name),
  }));

  function resoudre(schema: Schema): Schema {
    if (schema.$ref) return resoudre(spec.components.schemas[schema.$ref.split('/').pop()!]);
    if (schema.allOf?.length === 1) return { ...resoudre(schema.allOf[0]), nullable: schema.nullable };
    return schema;
  }

  function nomType(brut: Schema): string {
    const schema = resoudre(brut);
    let nom: string;
    const branches = schema.anyOf ?? schema.oneOf;
    if (branches) nom = [...new Set(branches.map(nomType))].join(` ${mots.ou} `);
    else if (schema.type === 'array') nom = mots.liste(schema.items ? nomType(schema.items) : mots.valeurs);
    else nom = mots.types[schema.type ?? ''] ?? mots.libre;
    return schema.nullable && !nom.includes('null') ? `${nom} ${mots.ou} null` : nom;
  }

  /** Contraintes lisibles : valeurs admises, bornes, défaut. */
  function contraintes(brut: Schema): string[] {
    const s = resoudre(brut);
    const notes: string[] = [];
    const valeurs = s.enum ?? (s.items ? resoudre(s.items).enum : undefined);
    if (valeurs) notes.push(valeurs.map(String).join(' · '));
    if (s.format === 'uuid') notes.push('UUID');
    if (s.pattern?.includes('0-9A-Fa-f')) notes.push(mots.couleur);
    if (s.pattern === '^\\d{4}-\\d{2}-\\d{2}$') notes.push(mots.date);
    if (s.minimum !== undefined && s.maximum !== undefined) notes.push(mots.de(s.minimum, s.maximum));
    else if (s.minimum !== undefined) notes.push(mots.min(s.minimum));
    if (s.minLength !== undefined && s.minLength > 1) notes.push(mots.caracteresMin(s.minLength));
    if (s.maxLength !== undefined) notes.push(mots.caracteresMax(s.maxLength));
    if (s.maxItems !== undefined) notes.push(mots.elementsMax(s.maxItems));
    if (s.default !== undefined) notes.push(mots.defaut(String(s.default)));
    return notes;
  }

  /** Champs d'un objet, ou des éléments d'une liste d'objets. */
  function champs(brut: Schema): Array<{ nom: string; schema: Schema; requis: boolean }> {
    const s = resoudre(brut);
    if (s.type === 'array' && s.items) return champs(s.items);
    return Object.entries(s.properties ?? {}).map(([nom, schema]) => ({
      nom,
      schema,
      requis: s.required?.includes(nom) ?? false,
    }));
  }

  function exempleCurl(op: OperationDoc): string {
    const requete = (op.parameters ?? []).filter((p) => p.in === 'query' && p.required);
    const valeurs: Record<string, string> = { content: 'https%3A%2F%2Fexample.com' };
    const suffixe = requete.length ? `?${requete.map((p) => `${p.name}=${valeurs[p.name] ?? '42'}`).join('&')}` : '';
    const url = `${API_URL}${op.chemin}${suffixe}`;
    const lignes = [`curl${op.methode === 'GET' ? '' : ` -X ${op.methode}`} "${url}"`];

    const cles = op.security.flatMap((s) => Object.keys(s));
    if (cles.includes('cleApi')) lignes.push(`-H "X-API-Key: $${langue === 'en' ? 'API_KEY' : 'CLE_API'}"`);
    else if (cles.includes('session')) lignes.push(`-H "Authorization: Bearer $${langue === 'en' ? 'TOKEN' : 'JETON'}"`);
    else if (cles.includes('cookieRefresh')) lignes.push(`-b "refreshToken=$${langue === 'en' ? 'REFRESH_TOKEN' : 'JETON_REFRESH'}"`);

    const corps = op.requestBody?.content['application/json'].example;
    if (corps) {
      lignes.push('-H "Content-Type: application/json"');
      lignes.push(`-d '${JSON.stringify(corps, null, 2).replace(/'/g, "'\\''")}'`);
    }
    const types = Object.keys(op.responses['200']?.content ?? {});
    if (types.some((t) => /^image|pdf|vcard|csv/.test(t)) && !op.chemin.startsWith('/q/')) {
      lignes.push(`-o ${types[0] === 'text/csv' ? 'scans.csv' : types[0] === 'text/vcard' ? 'contact.vcf' : types[0] === 'image/png' ? 'qr.png' : 'qr.svg'}`);
    }
    return lignes.join(' \\\n  ');
  }

  return { API_URL, GROUPES, resoudre, nomType, contraintes, champs, exempleCurl };
}
