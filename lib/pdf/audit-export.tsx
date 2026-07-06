import React from 'react';
import { Document, Page, Text, View, renderToBuffer } from '@react-pdf/renderer';
import { pdfStyles, MarkdownBlock, formatDate } from './common';
import { certStatus, type Company, type Policy, type RegisterItem } from '../types';
import type { ScoreBreakdown } from '../score';

interface CertRow {
  certificaat_nummer: string;
  naam: string;
  functie: string | null;
  employee_status: string;
  training_versie: string;
  uitgiftedatum: string;
  verloopdatum: string;
}

interface AuditRow {
  actie: string;
  wie: string;
  timestamp: string;
}

export interface AuditExportData {
  company: Company;
  score: ScoreBreakdown;
  register: RegisterItem[];
  beleid: Policy | null;
  transparantie: Policy | null;
  certificaten: CertRow[];
  auditLog: AuditRow[];
}

const cell = { paddingVertical: 3, paddingRight: 6, fontSize: 8 } as const;
const head = { ...cell, fontFamily: 'Helvetica-Bold' } as const;

function ExportDoc({ data }: { data: AuditExportData }) {
  const d = data;
  return (
    <Document title={`Compliance-dossier ${d.company.naam}`}>
      {/* Voorblad */}
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.brand}>AI Compliant</Text>
        <View style={{ marginTop: 120 }}>
          <Text style={pdfStyles.h1}>Compliance-dossier</Text>
          <Text style={{ fontSize: 16, marginBottom: 24 }}>{d.company.naam}</Text>
          <Text style={{ fontSize: 48, fontFamily: 'Helvetica-Bold', color: '#0a5c36' }}>
            {d.score.totaal}/100
          </Text>
          <Text style={{ ...pdfStyles.small, marginBottom: 32 }}>Compliance-score op {formatDate(new Date())}</Text>

          <View style={pdfStyles.hr} />
          <Text>Team getraind: {d.score.training.getraind}/{d.score.training.totaal} actieve medewerkers ({d.score.training.pct}%)</Text>
          <Text>AI-register compleet: {d.score.register.compleet}/{d.score.register.totaal} items ({d.score.register.pct}%)</Text>
          <Text>AI-beleid: {d.score.beleid.actueel ? 'actueel' : 'niet actueel'}</Text>
          <Text>Wetsupdates verwerkt: {d.score.updates.verwerkt}/{d.score.updates.totaal}</Text>
        </View>
        <View style={{ marginTop: 'auto' }}>
          <Text style={pdfStyles.small}>
            Dit dossier is automatisch samengesteld door AI Compliant en documenteert de stand van
            de AI-compliance van {d.company.naam} onder de EU AI Act (deployer-verplichtingen,
            waaronder art. 4 AI-geletterdheid). Opgesteld op basis van door de organisatie
            verstrekte informatie; vervangt geen juridisch advies.
          </Text>
        </View>
      </Page>

      {/* AI-register */}
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.brand}>AI Compliant</Text>
        <Text style={pdfStyles.h1}>1. AI-register</Text>
        <View style={{ ...pdfStyles.row, borderBottomWidth: 1, borderBottomColor: '#111' }}>
          <Text style={{ ...head, width: '18%' }}>Tool</Text>
          <Text style={{ ...head, width: '14%' }}>Aanbieder</Text>
          <Text style={{ ...head, width: '28%' }}>Doel</Text>
          <Text style={{ ...head, width: '12%' }}>Risico</Text>
          <Text style={{ ...head, width: '16%' }}>Data</Text>
          <Text style={{ ...head, width: '12%' }}>DPA</Text>
        </View>
        {d.register.map((r, i) => (
          <View key={i} style={{ ...pdfStyles.row, borderBottomWidth: 0.5, borderBottomColor: '#ddd' }}>
            <Text style={{ ...cell, width: '18%' }}>{r.tool_naam}</Text>
            <Text style={{ ...cell, width: '14%' }}>{r.aanbieder ?? '—'}</Text>
            <Text style={{ ...cell, width: '28%' }}>{r.doel_van_gebruik ?? '—'}</Text>
            <Text style={{ ...cell, width: '12%' }}>{r.risiconiveau ?? '—'}</Text>
            <Text style={{ ...cell, width: '16%' }}>{(r.data_categorien ?? []).join(', ') || '—'}</Text>
            <Text style={{ ...cell, width: '12%' }}>{r.dpa_status ?? '—'}</Text>
          </View>
        ))}
        {d.register.length === 0 && <Text style={pdfStyles.small}>Geen items in het register.</Text>}
      </Page>

      {/* Beleid */}
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.brand}>AI Compliant</Text>
        <Text style={pdfStyles.h1}>2. AI-beleid</Text>
        {d.beleid ? (
          <>
            <Text style={{ ...pdfStyles.small, marginBottom: 12 }}>
              Versie {d.beleid.versie} · {formatDate(d.beleid.gegenereerd_op)} · status: {d.beleid.status}
            </Text>
            <MarkdownBlock text={d.beleid.inhoud} />
          </>
        ) : (
          <Text>Er is nog geen AI-beleid gepubliceerd.</Text>
        )}
      </Page>

      {/* Transparantieteksten */}
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.brand}>AI Compliant</Text>
        <Text style={pdfStyles.h1}>3. Transparantieteksten</Text>
        {d.transparantie ? (
          <MarkdownBlock text={d.transparantie.inhoud} />
        ) : (
          <Text>Er zijn nog geen transparantieteksten gepubliceerd.</Text>
        )}
      </Page>

      {/* Certificaten */}
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.brand}>AI Compliant</Text>
        <Text style={pdfStyles.h1}>4. Certificatenoverzicht</Text>
        <Text style={{ ...pdfStyles.small, marginBottom: 8 }}>
          Inclusief gearchiveerde ex-medewerkers (getraind tijdens dienstverband).
        </Text>
        <View style={{ ...pdfStyles.row, borderBottomWidth: 1, borderBottomColor: '#111' }}>
          <Text style={{ ...head, width: '22%' }}>Nummer</Text>
          <Text style={{ ...head, width: '22%' }}>Medewerker</Text>
          <Text style={{ ...head, width: '14%' }}>Dienst</Text>
          <Text style={{ ...head, width: '10%' }}>Versie</Text>
          <Text style={{ ...head, width: '16%' }}>Uitgegeven</Text>
          <Text style={{ ...head, width: '16%' }}>Geldig tot</Text>
        </View>
        {d.certificaten.map((c, i) => (
          <View key={i} style={{ ...pdfStyles.row, borderBottomWidth: 0.5, borderBottomColor: '#ddd' }}>
            <Text style={{ ...cell, width: '22%' }}>{c.certificaat_nummer}</Text>
            <Text style={{ ...cell, width: '22%' }}>{c.naam}</Text>
            <Text style={{ ...cell, width: '14%' }}>{c.employee_status === 'actief' ? 'actief' : 'uit dienst'}</Text>
            <Text style={{ ...cell, width: '10%' }}>{c.training_versie}</Text>
            <Text style={{ ...cell, width: '16%' }}>{formatDate(c.uitgiftedatum)}</Text>
            <Text style={{ ...cell, width: '16%' }}>
              {formatDate(c.verloopdatum)} ({certStatus(c.verloopdatum).replace('_', ' ')})
            </Text>
          </View>
        ))}
        {d.certificaten.length === 0 && <Text style={pdfStyles.small}>Nog geen certificaten uitgegeven.</Text>}
      </Page>

      {/* Audit-log */}
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.brand}>AI Compliant</Text>
        <Text style={pdfStyles.h1}>5. Audit-log</Text>
        {d.auditLog.map((a, i) => (
          <View key={i} style={{ ...pdfStyles.row, borderBottomWidth: 0.5, borderBottomColor: '#eee' }}>
            <Text style={{ ...cell, width: '24%' }}>
              {new Date(a.timestamp).toLocaleString('nl-NL', { dateStyle: 'short', timeStyle: 'short' })}
            </Text>
            <Text style={{ ...cell, width: '56%' }}>{a.actie}</Text>
            <Text style={{ ...cell, width: '20%' }}>{a.wie}</Text>
          </View>
        ))}
        {d.auditLog.length === 0 && <Text style={pdfStyles.small}>Nog geen gebeurtenissen gelogd.</Text>}
      </Page>
    </Document>
  );
}

export async function auditExportPdf(data: AuditExportData): Promise<Buffer> {
  return renderToBuffer(<ExportDoc data={data} />);
}
