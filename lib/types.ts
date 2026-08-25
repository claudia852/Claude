export interface Company {
  id: string;
  naam: string;
  bedrijfscode: string;
  kvk_nummer: string | null;
  logo_url: string | null;
  contactpersoon_naam: string;
  contactpersoon_email: string;
  plan: 'starter' | 'team' | 'groot';
  status: 'actief' | 'pilot' | 'gepauzeerd';
  sector: string | null;
  is_open_inschrijving?: boolean;
  intake: Record<string, string> | null;
  beleid_vragen: QuizQuestion[] | null;
  cert_volgnummer: number;
  created_at: string;
}

export interface CompanyAdmin {
  id: string;
  company_id: string;
  naam: string;
  email: string;
}

export interface Employee {
  id: string;
  company_id: string;
  naam: string;
  email: string;
  functie: string | null;
  rol_profiel: 'basis' | 'intensief';
  status: 'actief' | 'uit_dienst';
  in_dienst_datum: string | null;
  uit_dienst_datum: string | null;
}

export interface TrainingModule {
  titel: string;
  content: string;
}

export interface QuizQuestion {
  vraag: string;
  opties: string[];
  juist: number;
  toelichting?: string;
}

export interface Training {
  id: string;
  titel: string;
  versie: string;
  beschrijving: string | null;
  geldig_maanden: number;
  modules: TrainingModule[];
  vragen: QuizQuestion[];
  actief: boolean;
}

export interface TrainingAssignment {
  id: string;
  employee_id: string;
  training_id: string;
  status: 'uitgenodigd' | 'bezig' | 'geslaagd' | 'verlopen';
  uitgenodigd_op: string;
  gestart_op: string | null;
  afgerond_op: string | null;
  invite_token: string;
}

export interface Certificate {
  id: string;
  certificaat_nummer: string;
  employee_id: string;
  training_id: string;
  training_versie: string;
  uitgiftedatum: string;
  verloopdatum: string;
  hertraining_aanbevolen: boolean;
}

export interface RegisterItem {
  id: string;
  company_id: string;
  tool_naam: string;
  aanbieder: string | null;
  doel_van_gebruik: string | null;
  risiconiveau: 'minimaal' | 'beperkt' | 'hoog' | null;
  data_categorien: string[];
  dpa_status: 'aanwezig' | 'niet_nodig' | 'ontbreekt' | null;
  laatst_gecontroleerd_op: string | null;
}

export interface Policy {
  id: string;
  company_id: string;
  type: 'ai_beleid' | 'transparantieteksten';
  versie: number;
  inhoud: string;
  gegenereerd_op: string;
  status: 'actueel' | 'verouderd' | 'concept';
}

export interface LawUpdate {
  id: string;
  titel: string;
  datum: string;
  samenvatting: string;
  inhoud: string | null;
  actie_vereist: boolean;
  nieuwe_training_id: string | null;
}

export type CertStatus = 'geldig' | 'verloopt_binnenkort' | 'verlopen';

export function certStatus(verloopdatum: string): CertStatus {
  const now = new Date();
  const end = new Date(verloopdatum);
  if (end < now) return 'verlopen';
  const days = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return days < 60 ? 'verloopt_binnenkort' : 'geldig';
}
