import document from '../../../api/openapi.en.json';
import { creerDoc } from '@/lib/openapi';
import { ApiDocs } from './ApiDocs';

const doc = creerDoc(document, 'en');

export default function ApiDocsEn() {
  return <ApiDocs doc={doc} />;
}
