import Anthropic from '@anthropic-ai/sdk';
import type { Company } from './types';

// Generator: intake-antwoorden -> concept AI-register + concept AI-beleid + transparantieteksten.
// Claudia reviewt de concepten in het admin-panel voordat ze naar de klant gaan.

export interface GeneratedConcepts {
  register: {
    tool_naam: string;
    aanbieder: string;
    doel_van_gebruik: string;
    risiconiveau: 'minimaal' | 'beperkt' | 'hoog';
    data_categorien: string[];
    dpa_status: 'aanwezig' | 'niet_nodig' | 'ontbreekt';
  }[];
  ai_beleid: string; // markdown
  transparantieteksten: string; // markdown
}

const SCHEMA = {
  type: 'object',
  properties: {
    register: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          tool_naam: { type: 'string' },
          aanbieder: { type: 'string' },
          doel_van_gebruik: { type: 'string' },
          risiconiveau: { type: 'string', enum: ['minimaal', 'beperkt', 'hoog'] },
          data_categorien: {
            type: 'array',
            items: { type: 'string', enum: ['klantdata', 'persoonsgegevens', 'intern', 'geen'] },
          },
          dpa_status: { type: 'string', enum: ['aanwezig', 'niet_nodig', 'ontbreekt'] },
        },
        required: [
          'tool_naam',
          'aanbieder',
          'doel_van_gebruik',
          'risiconiveau',
          'data_categorien',
          'dpa_status',
        ],
        additionalProperties: false,
      },
    },
    ai_beleid: { type: 'string' },
    transparantieteksten: { type: 'string' },
  },
  required: ['register', 'ai_beleid', 'transparantieteksten'],
  additionalProperties: false,
} as const;

const SYSTEM = `Je bent een compliance-assistent voor Nederlandse MKB-bedrijven die AI gebruiken (deployers onder de EU AI Act). Op basis van intake-antwoorden stel je drie dingen op, in het Nederlands:

1. Een concept-AI-register: per genoemde of redelijkerwijs afleidbare AI-tool het doel, het risiconiveau volgens de EU AI Act (minimaal/beperkt/hoog), welke datacategorieën erin gaan en of een verwerkersovereenkomst (DPA) nodig/aanwezig lijkt. Gebruik 'ontbreekt' als een DPA nodig lijkt maar niet bevestigd is; 'niet_nodig' alleen als er geen persoonsgegevens of klantdata in de tool gaan.

2. Een concept-AI-beleid als markdown-document met deze secties: Doel en reikwijdte; Toegestane AI-tools en gebruik; Datagebruik en verboden invoer; Controle van output en verantwoordelijkheid; Transparantie richting klanten; Incidenten melden; Training en AI-geletterdheid (art. 4); Beheer en herziening. Schrijf concreet en praktisch voor dit specifieke bedrijf, geen juridisch jargon.

3. Transparantieteksten: korte kopieerbare snippets (markdown, met kopjes) voor (a) de website, (b) een chatbot-disclaimer indien van toepassing, en (c) een e-mailfooter, waarin het bedrijf transparant is over AI-gebruik.

Sluit het beleid altijd af met deze disclaimer: "Dit document is opgesteld op basis van door u verstrekte informatie en vervangt geen juridisch advies."

Noem certificaten of trainingen nooit "officieel erkend"; de juiste formulering is "bewijs van AI-geletterdheidstraining conform artikel 4 EU AI Act".`;

export async function generateConcepts(company: Company): Promise<GeneratedConcepts> {
  const client = new Anthropic();

  const intake = company.intake ?? {};
  const prompt = [
    `Bedrijf: ${company.naam}`,
    `Sector: ${company.sector ?? 'onbekend'}`,
    `Plan: ${company.plan}`,
    '',
    'Intake-antwoorden:',
    ...Object.entries(intake).map(([k, v]) => `- ${k}: ${v}`),
  ].join('\n');

  const stream = client.messages.stream({
    model: 'claude-opus-4-8',
    max_tokens: 16000,
    thinking: { type: 'adaptive' },
    system: SYSTEM,
    output_config: { format: { type: 'json_schema', schema: SCHEMA } },
    messages: [{ role: 'user', content: prompt }],
  });

  const message = await stream.finalMessage();

  if (message.stop_reason === 'refusal') {
    throw new Error('De generator heeft dit verzoek geweigerd. Pas de intake aan en probeer opnieuw.');
  }

  const text = message.content.find((b) => b.type === 'text');
  if (!text || text.type !== 'text') {
    throw new Error('Geen tekstuele output van de generator ontvangen.');
  }

  return JSON.parse(text.text) as GeneratedConcepts;
}
