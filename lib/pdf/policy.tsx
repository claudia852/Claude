import React from 'react';
import { Document, Page, Text, View, renderToBuffer } from '@react-pdf/renderer';
import { pdfStyles, MarkdownBlock, formatDate } from './common';
import type { Company, Policy } from '../types';

function PolicyDoc({ policy, company }: { policy: Policy; company: Company }) {
  const titel = policy.type === 'ai_beleid' ? 'AI-beleid' : 'Transparantieteksten';
  return (
    <Document title={`${titel} — ${company.naam}`}>
      <Page size="A4" style={pdfStyles.page}>
        <Text style={pdfStyles.brand}>AI Compliant</Text>
        <Text style={pdfStyles.h1}>{titel}</Text>
        <Text style={{ ...pdfStyles.small, marginBottom: 16 }}>
          {company.naam} · versie {policy.versie} · {formatDate(policy.gegenereerd_op)}
        </Text>
        <View style={pdfStyles.hr} />
        <MarkdownBlock text={policy.inhoud} />
        <View style={pdfStyles.hr} />
        <Text style={pdfStyles.small}>
          Opgesteld op basis van door u verstrekte informatie; vervangt geen juridisch advies.
        </Text>
      </Page>
    </Document>
  );
}

export async function policyPdf(props: { policy: Policy; company: Company }): Promise<Buffer> {
  return renderToBuffer(<PolicyDoc {...props} />);
}
