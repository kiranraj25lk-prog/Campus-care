import React, { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import { formatCategoryLabel, formatDate, formatStatusLabel, formatTokenNumber } from '../lib/complaintHelpers';

export default function PrintableTicketButton({ complaint }) {
  const { t } = useTranslation();
  const [generating, setGenerating] = useState(false);

  if (!complaint) return null;

  const handleDownloadTicket = async () => {
    setGenerating(true);
    try {
      const token = formatTokenNumber(complaint);
      const trackingUrl = `${window.location.origin}/student/complaints?id=${encodeURIComponent(complaint.id)}`;
      const qrDataUrl = await QRCode.toDataURL(trackingUrl, { width: 160, margin: 1 });

      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 148, 24, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.text('CampusCare — Complaint Ticket', 12, 15);

      doc.setTextColor(20, 20, 20);
      doc.setFontSize(11);
      doc.text(`Token Number: ${token}`, 12, 36);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      const rows = [
        ['Title', complaint.title || 'N/A'],
        ['Category', formatCategoryLabel(complaint.category)],
        ['Severity', complaint.priority || 'Medium'],
        ['Status', formatStatusLabel(complaint.status)],
        ['Department', formatCategoryLabel(complaint.category)],
        ['Filed Date', formatDate(complaint.created_at)]
      ];

      let y = 45;
      rows.forEach(([label, val]) => {
        doc.setFont('helvetica', 'bold');
        doc.text(`${label}:`, 12, y);
        doc.setFont('helvetica', 'normal');
        const wrapped = doc.splitTextToSize(String(val), 88);
        doc.text(wrapped, 44, y);
        y += Math.max(7, wrapped.length * 5 + 2);
      });

      doc.addImage(qrDataUrl, 'PNG', 50, y + 6, 46, 46);
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('Scan QR to track live complaint status', 74, y + 57, { align: 'center' });

      doc.save(`CampusCare_Ticket_${token}.pdf`);
    } catch (err) {
      console.error('Ticket PDF error:', err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 no-print">
      <button
        type="button"
        onClick={handleDownloadTicket}
        disabled={generating}
        className="pf-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{generating ? '...' : t('ticket.downloadTicket')}</span>
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="pf-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium"
      >
        <Printer className="w-3.5 h-3.5" />
        <span>{t('ticket.printTicket')}</span>
      </button>
    </div>
  );
}
