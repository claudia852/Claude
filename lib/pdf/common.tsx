import React from 'react';
import { StyleSheet, Text, View } from '@react-pdf/renderer';

export const pdfStyles = StyleSheet.create({
  page: {
    padding: 56,
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#111111',
    lineHeight: 1.5,
  },
  brand: {
    fontSize: 9,
    letterSpacing: 2,
    color: '#0a5c36',
    marginBottom: 24,
    textTransform: 'uppercase',
    fontFamily: 'Helvetica-Bold',
  },
  h1: { fontSize: 22, fontFamily: 'Helvetica-Bold', marginBottom: 8 },
  h2: { fontSize: 14, fontFamily: 'Helvetica-Bold', marginTop: 16, marginBottom: 6 },
  h3: { fontSize: 11, fontFamily: 'Helvetica-Bold', marginTop: 10, marginBottom: 4 },
  small: { fontSize: 8, color: '#666666' },
  row: { flexDirection: 'row' },
  hr: { borderBottomWidth: 1, borderBottomColor: '#dddddd', marginVertical: 12 },
});

// Zeer eenvoudige markdown-weergave: koppen, bullets, platte tekst.
export function MarkdownBlock({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <View>
      {lines.map((line, i) => {
        const t = line.trim();
        if (!t) return <View key={i} style={{ height: 6 }} />;
        if (t.startsWith('### ')) return <Text key={i} style={pdfStyles.h3}>{strip(t.slice(4))}</Text>;
        if (t.startsWith('## ')) return <Text key={i} style={pdfStyles.h2}>{strip(t.slice(3))}</Text>;
        if (t.startsWith('# ')) return <Text key={i} style={{ ...pdfStyles.h2, fontSize: 16 }}>{strip(t.slice(2))}</Text>;
        if (t.startsWith('- ') || t.startsWith('* '))
          return (
            <View key={i} style={{ flexDirection: 'row', marginLeft: 8 }}>
              <Text>{'•  '}</Text>
              <Text style={{ flex: 1 }}>{strip(t.slice(2))}</Text>
            </View>
          );
        return <Text key={i}>{strip(t)}</Text>;
      })}
    </View>
  );
}

function strip(s: string): string {
  return s.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1');
}

export function formatDate(d: string | Date): string {
  return new Date(d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
}
