import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { PDFViewer } from '@react-pdf/renderer';
import { formatCurrency, formatDate } from '../../utils/format';

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: 'Helvetica', fontSize: 10, color: '#1a1a2e' },
  header: { backgroundColor: '#6366f1', padding: 20, marginBottom: 20, borderRadius: 4 },
  brand: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  invoiceLabel: { color: '#fff', fontSize: 18, textAlign: 'right' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#6366f1', padding: 8, marginTop: 16 },
  tableHeaderText: { color: '#fff', fontWeight: 'bold', flex: 1 },
  tableRow: { flexDirection: 'row', padding: 8, borderBottom: '1px solid #eee' },
  total: { fontSize: 14, fontWeight: 'bold', marginTop: 16, textAlign: 'right' },
});

function InvoiceDocument({ invoice }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.brand}>FlowDesk</Text>
          <Text style={styles.invoiceLabel}>INVOICE {invoice.invoiceNumber}</Text>
        </View>
        <View style={styles.row}>
          <View>
            <Text>Bill To: {invoice.client?.name}</Text>
            <Text>{invoice.client?.email}</Text>
          </View>
          <View>
            <Text>Due: {formatDate(invoice.dueDate)}</Text>
            <Text>Status: {invoice.status}</Text>
          </View>
        </View>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderText, { flex: 3 }]}>Description</Text>
          <Text style={styles.tableHeaderText}>Qty</Text>
          <Text style={styles.tableHeaderText}>Rate</Text>
          <Text style={styles.tableHeaderText}>Amount</Text>
        </View>
        {(invoice.lineItems || []).map((item, i) => (
          <View key={i} style={styles.tableRow}>
            <Text style={{ flex: 3 }}>{item.description}</Text>
            <Text style={{ flex: 1 }}>{item.quantity}</Text>
            <Text style={{ flex: 1 }}>{formatCurrency(item.rate)}</Text>
            <Text style={{ flex: 1 }}>{formatCurrency(item.amount || item.quantity * item.rate)}</Text>
          </View>
        ))}
        <Text style={styles.total}>Total: {formatCurrency(invoice.total)}</Text>
      </Page>
    </Document>
  );
}

export default function InvoicePDF({ invoice }) {
  if (!invoice) return null;

  return (
    <div className="glass-card overflow-hidden h-[500px]">
      <PDFViewer width="100%" height="100%" showToolbar={false}>
        <InvoiceDocument invoice={invoice} />
      </PDFViewer>
    </div>
  );
}
