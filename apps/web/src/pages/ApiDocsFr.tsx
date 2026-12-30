import document from '../../../api/openapi.json';
import { creerDoc } from '@/lib/openapi';
import { ApiDocs } from './ApiDocs';

const doc = creerDoc(document, 'fr');

export default function ApiDocsFr() {
  return <ApiDocs doc={doc} />;
}
