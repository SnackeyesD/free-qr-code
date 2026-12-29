import document from '../../../api/openapi.json';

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

const spec = document as unknown as {
  servers: Array<{ url: string }>;
  tags: Array<{ name: string; description: string }>;
  paths: Record<string, Record<string, Omit<OperationDoc, 'methode' | 'chemin'>>>;
  components: { schemas: Record<string, Schema> };
};

export const API_URL = spec.servers[0].url;

const operations: OperationDoc[] = Object.entries(spec.paths).flatMap(([chemin, methodes]) =>
  Object.entries(methodes).map(([methode, op]) => ({ ...op, methode: methode.toUpperCase(), chemin })),
);

export const GROUPES = spec.tags.map((tag) => ({
  ...tag,
  id: tag.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-'),
  operations: operations.filter((op) => op.tags[0] === tag.name),
}));

export function resoudre(schema: Schema): Schema {
  if (schema.$ref) return resoudre(spec.components.schemas[schema.$ref.split('/').pop()!]);
  if (schema.allOf?.length === 1) return { ...resoudre(schema.allOf[0]), nullable: schema.nullable };
  return schema;
}

const TYPES: Record<string, string> = {
  string: 'texte',
  integer: 'entier',
  number: 'nombre',
  boolean: 'booléen',
  object: 'objet',
};

export function nomType(brut: Schema): string {
  const schema = resoudre(brut);
  let nom: string;
  const branches = schema.anyOf ?? schema.oneOf;
  if (branches) nom = [...new Set(branches.map(nomType))].join(' ou ');
  else if (schema.type === 'array') nom = `liste de ${schema.items ? nomType(schema.items) : 'valeurs'}`;
  else nom = TYPES[schema.type ?? ''] ?? 'libre';
  return schema.nullable && !nom.includes('null') ? `${nom} ou null` : nom;
}

/** Contraintes lisibles : valeurs admises, bornes, défaut. */
export function contraintes(brut: Schema): string[] {
  const s = resoudre(brut);
  const notes: string[] = [];
  const valeurs = s.enum ?? (s.items ? resoudre(s.items).enum : undefined);
  if (valeurs) notes.push(valeurs.map(String).join(' · '));
  if (s.format === 'uuid') notes.push('UUID');
  if (s.pattern?.includes('0-9A-Fa-f')) notes.push('couleur #RRVVBB');
  if (s.pattern === '^\\d{4}-\\d{2}-\\d{2}$') notes.push('AAAA-MM-JJ');
  if (s.minimum !== undefined && s.maximum !== undefined) notes.push(`de ${s.minimum} à ${s.maximum}`);
  else if (s.minimum !== undefined) notes.push(`${s.minimum} au minimum`);
  if (s.minLength !== undefined && s.minLength > 1) notes.push(`${s.minLength} caractères au minimum`);
  if (s.maxLength !== undefined) notes.push(`${s.maxLength} caractères au maximum`);
  if (s.maxItems !== undefined) notes.push(`${s.maxItems} éléments au maximum`);
  if (s.default !== undefined) notes.push(`par défaut : ${String(s.default)}`);
  return notes;
}

/** Champs d'un objet, ou des éléments d'une liste d'objets. */
export function champs(brut: Schema): Array<{ nom: string; schema: Schema; requis: boolean }> {
  const s = resoudre(brut);
  if (s.type === 'array' && s.items) return champs(s.items);
  return Object.entries(s.properties ?? {}).map(([nom, schema]) => ({
    nom,
    schema,
    requis: s.required?.includes(nom) ?? false,
  }));
}

export function exempleCurl(op: OperationDoc): string {
  const requete = (op.parameters ?? []).filter((p) => p.in === 'query' && p.required);
  const valeurs: Record<string, string> = { content: 'https%3A%2F%2Fexample.com' };
  const suffixe = requete.length ? `?${requete.map((p) => `${p.name}=${valeurs[p.name] ?? '42'}`).join('&')}` : '';
  const url = `${API_URL}${op.chemin}${suffixe}`;
  const lignes = [`curl${op.methode === 'GET' ? '' : ` -X ${op.methode}`} "${url}"`];

  const cles = op.security.flatMap((s) => Object.keys(s));
  if (cles.includes('cleApi')) lignes.push('-H "X-API-Key: $CLE_API"');
  else if (cles.includes('session')) lignes.push('-H "Authorization: Bearer $JETON"');
  else if (cles.includes('cookieRefresh')) lignes.push('-b "refreshToken=$JETON_REFRESH"');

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
