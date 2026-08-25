import React from 'react';
import { Document, Page, Text, View, renderToBuffer } from '@react-pdf/renderer';
import { pdfStyles, formatDate } from './common';
import type { Certificate, Company, Employee, Training } from '../types';

function CertificateDoc({
  cert,
  employee,
  company,
  training,
}: {
  cert: Certificate;
  employee: Employee;
  company: Company;
  training: Training;
}) {
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL || ''}/verify/${cert.certificaat_nummer}`;
  return (
    <Document title={`Bewijs ${cert.certificaat_nummer}`}>
      <Page size="A4" style={{ ...pdfStyles.page, padding: 72 }}>
        <View style={{ borderWidth: 2, borderColor: '#111111', padding: 48, flex: 1 }}>
          <Text style={pdfStyles.brand}>AI Compliant</Text>
          <Text style={{ fontSize: 11, color: '#555555', marginBottom: 4 }}>
            Bewijs van AI-geletterdheidstraining
          </Text>
          <Text style={{ fontSize: 9, color: '#888888', marginBottom: 32 }}>
            conform artikel 4 EU AI Act
          </Text>

          <Text style={{ fontSize: 12, marginBottom: 8 }}>Hierbij wordt verklaard dat</Text>
          <Text style={{ fontSize: 26, fontFamily: 'Helvetica-Bold', marginBottom: 8 }}>
            {employee.naam}
          </Text>
          <Text style={{ fontSize: 11, marginBottom: 24 }}>
            {company.is_open_inschrijving
              ? `de training ${training.titel} (versie ${cert.training_versie}) met goed gevolg heeft afgerond.`
              : `werkzaam bij ${company.naam}${employee.functie ? ` als ${employee.functie}` : ''}, de training ${training.titel} (versie ${cert.training_versie}) met goed gevolg heeft afgerond.`}
          </Text>

          <View style={pdfStyles.hr} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <View>
              <Text style={pdfStyles.small}>Certificaatnummer</Text>
              <Text style={{ fontFamily: 'Helvetica-Bold' }}>{cert.certificaat_nummer}</Text>
            </View>
            <View>
              <Text style={pdfStyles.small}>Uitgiftedatum</Text>
              <Text>{formatDate(cert.uitgiftedatum)}</Text>
            </View>
            <View>
              <Text style={pdfStyles.small}>Geldig tot</Text>
              <Text>{formatDate(cert.verloopdatum)}</Text>
            </View>
          </View>

          <View style={{ marginTop: 'auto' }}>
            <Text style={pdfStyles.small}>
              Verifieer de geldigheid van dit bewijs op {verifyUrl}
            </Text>
            <Text style={{ ...pdfStyles.small, marginTop: 4 }}>
              Dit is een bewijs van deelname en toetsing; het is geen door een overheidsinstantie
              erkend diploma.
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function certificatePdf(props: {
  cert: Certificate;
  employee: Employee;
  company: Company;
  training: Training;
}): Promise<Buffer> {
  return renderToBuffer(<CertificateDoc {...props} />);
}
