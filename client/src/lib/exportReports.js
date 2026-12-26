import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  formatCategoryLabel,
  formatDate,
  formatStatusLabel,
  formatTokenNumber
} from './complaintHelpers';

export function exportComplaintsExcel(complaints = []) {
  const exportData = complaints.map((c) => ({
    Token: formatTokenNumber(c),
    Title: c.title,
    Category: formatCategoryLabel(c.category),
    Severity: c.priority || 'Medium',
    Status: formatStatusLabel(c.status),
    Student: c.student_name || 'Student',
    Remarks: c.admin_remarks || '',
    Created: formatDate(c.created_at)
  }));

  const ws = XLSX.utils.json_to_sheet(exportData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Complaints');
  XLSX.writeFile(wb, `CampusCare_Complaints_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportComplaintsPdfReport(complaints = [], { dateFrom = '', dateTo = '' } = {}) {
  const doc = new jsPDF('landscape');
  const totalCount = complaints.length;
  const resolvedCount = complaints.filter((c) => c.status === 'resolved').length;
  const pendingCount = complaints.filter((c) => c.status === 'pending').length;
  const clearance = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

  doc.setFontSize(16);
  doc.text('CampusCare — Complaints Report', 14, 16);
  doc.setFontSize(9.5);
  doc.text(
    `Date Range: ${dateFrom || 'All'} to ${dateTo || 'Present'}  |  Total: ${totalCount}  |  Resolved: ${resolvedCount}  |  Pending: ${pendingCount}  |  Clearance: ${clearance}%`,
    14,
    23
  );

  const catCounts = {};
  complaints.forEach((c) => {
    const lbl = formatCategoryLabel(c.category);
    catCounts[lbl] = (catCounts[lbl] || 0) + 1;
  });

  autoTable(doc, {
    startY: 28,
    head: [['Category', 'Complaints Count']],
    body: Object.entries(catCounts),
    styles: { fontSize: 8 },
    tableWidth: 110
  });

  const rows = complaints.map((c) => [
    formatTokenNumber(c),
    (c.title || '').slice(0, 40),
    formatCategoryLabel(c.category),
    c.priority || 'Medium',
    formatStatusLabel(c.status),
    c.student_name || 'Student',
    formatDate(c.created_at)
  ]);

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 6,
    head: [['Token', 'Title', 'Category', 'Severity', 'Status', 'Student', 'Date']],
    body: rows,
    styles: { fontSize: 8 }
  });

  doc.save(`CampusCare_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}

export async function exportAnalyticsPdfReport({
  stats,
  categoryData,
  clearanceRate,
  dateFrom = '',
  dateTo = '',
  chartsContainerEl = null
}) {
  const doc = new jsPDF('portrait');
  doc.setFontSize(16);
  doc.text('CampusCare — Admin Analytics Report', 14, 18);
  doc.setFontSize(9.5);
  doc.text(
    `Date Range: ${dateFrom || 'All'} to ${dateTo || 'Present'} | Total: ${stats.total} | Resolved: ${stats.resolved} | Pending: ${stats.pending} | Clearance: ${clearanceRate}% | Avg Resolution: ${stats.avgResolutionDays}d`,
    14,
    25
  );

  autoTable(doc, {
    startY: 31,
    head: [['Category / Department', 'Count']],
    body: (categoryData || []).map((d) => [d.name, d.value]),
    styles: { fontSize: 8.5 }
  });

  let imgY = doc.lastAutoTable.finalY + 8;
  const svgs = chartsContainerEl?.querySelectorAll('svg.recharts-surface') || [];
  for (const svg of Array.from(svgs).slice(0, 2)) {
    try {
      const xml = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      await new Promise((res) => {
        img.onload = res;
        img.onerror = res;
        img.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 320;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const png = canvas.toDataURL('image/png');
        if (imgY + 65 > 280) {
          doc.addPage();
          imgY = 20;
        }
        doc.addImage(png, 'PNG', 14, imgY, 175, 62);
        imgY += 68;
      }
      URL.revokeObjectURL(url);
    } catch {
      // Skip chart capture if blocked
    }
  }

  doc.save(`CampusCare_Analytics_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}
