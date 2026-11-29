import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Product, SiteSettings } from '@/types/database';

export interface GeneratePdfOptions {
  title: string;
  subtitle?: string;
  products: Product[];
  settings: SiteSettings;
  season?: string;
}

export async function generateBrandedCataloguePdf(options: GeneratePdfOptions): Promise<Blob> {
  const { title, subtitle, products, settings, season } = options;

  // Create A4 portrait document
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Primary colors
  const goldColor: [number, number, number] = [197, 160, 89]; // #C5A059
  const darkCharcoal: [number, number, number] = [26, 26, 26]; // #1A1A1A
  const mutedGray: [number, number, number] = [120, 120, 120];

  // ===================== COVER PAGE =====================
  // Subtle border frame
  doc.setDrawColor(...goldColor);
  doc.setLineWidth(0.8);
  doc.rect(12, 12, pageWidth - 24, pageHeight - 24);

  doc.setLineWidth(0.3);
  doc.rect(14, 14, pageWidth - 28, pageHeight - 28);

  // Brand Name
  doc.setTextColor(...darkCharcoal);
  doc.setFont('times', 'bold');
  doc.setFontSize(32);
  doc.text('iQUEEN LIFESTYLE', pageWidth / 2, 60, { align: 'center' });

  // Tagline
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...goldColor);
  doc.text('FASHION BEYOND BORDERS', pageWidth / 2, 69, { align: 'center' });

  // Decorative divider
  doc.setDrawColor(...goldColor);
  doc.setLineWidth(0.5);
  doc.line(pageWidth / 2 - 35, 75, pageWidth / 2 + 35, 75);

  // Catalogue Title
  doc.setTextColor(...darkCharcoal);
  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.text(title.toUpperCase(), pageWidth / 2, 120, { align: 'center' });

  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(...mutedGray);
    doc.text(subtitle, pageWidth / 2, 128, { align: 'center' });
  }

  // Season & Year
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...goldColor);
  doc.text(`INTERNATIONAL EXPORT LOOKBOOK • ${season || '2026/2027'}`, pageWidth / 2, 142, {
    align: 'center',
  });

  // Notice: Wholesale quotation only
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(...mutedGray);
  doc.text(
    'CONFIDENTIAL WHOLESALE CATALOGUE — PREPARED EXCLUSIVELY FOR REGISTERED BUYERS',
    pageWidth / 2,
    180,
    { align: 'center' }
  );
  doc.text(
    'PRICING IS SUBJECT TO QUANTITY & FREIGHT TERMS (FOB / CIF AVAILABLE UPON ENQUIRY)',
    pageWidth / 2,
    186,
    { align: 'center' }
  );

  // Bottom Company Info
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...darkCharcoal);
  doc.text(settings.export_address, pageWidth / 2, pageHeight - 35, { align: 'center' });
  doc.text(
    `Email: ${settings.contact_email}  |  WhatsApp / Phone: ${settings.whatsapp_number}`,
    pageWidth / 2,
    pageHeight - 28,
    { align: 'center' }
  );

  // ===================== PRODUCT PAGES =====================
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    doc.addPage();

    // Running Header
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...darkCharcoal);
    doc.text('iQUEEN LIFESTYLE', 15, 14);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...mutedGray);
    doc.text('INTERNATIONAL WHOLESALE CATALOGUE', pageWidth - 15, 14, { align: 'right' });

    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(15, 17, pageWidth - 15, 17);

    // Product Title & SKU
    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...darkCharcoal);
    doc.text(p.title, 15, 28);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...goldColor);
    doc.text(`SKU: ${p.sku}  •  CATEGORY: ${p.category.toUpperCase()}`, 15, 34);

    // Description
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(60, 60, 60);
    const splitDesc = doc.splitTextToSize(p.description, pageWidth - 30);
    doc.text(splitDesc, 15, 42);

    const descHeight = splitDesc.length * 5;
    const tableStartY = 45 + descHeight;

    // Specifications Table using autoTable
    const specsData = [
      ['Fabric & Composition', p.fabric || 'Upon Tech-Pack Request'],
      ['Neckline Style', p.neckline || 'As Illustrated'],
      ['Sleeve Type & Length', `${p.sleeve_type || 'Standard'} ${p.sleeve_length ? `(${p.sleeve_length})` : ''}`],
      ['Garment Silhouette / Fit', `${p.fit_type || 'Regular Tailored'} (${p.garment_length || 'Standard'})`],
      ['Available Colors', (p.variants?.map((v) => v.color_name).filter(Boolean) || ['Standard Assortment']).filter((v, idx, arr) => arr.indexOf(v) === idx).join(', ')],
      ['Standard Size Scale', (p.variants?.map((v) => v.size).filter(Boolean) || ['XS, S, M, L, XL']).filter((v, idx, arr) => arr.indexOf(v) === idx).join(', ')],
      ['Bust Measurements', p.bust_measurements || 'Graded standard export specifications'],
      ['Waist Measurements', p.waist_measurements || 'Graded standard export specifications'],
      ['Hip Measurements', p.hip_measurements || 'Graded standard export specifications'],
      ['Measurement Standard', `Metric (${p.measurement_unit || 'cm'}) / Graded tolerance ±1cm`],
      ['Standard MOQ', `${p.variants?.[0]?.moq || settings.min_order_quantity_default} units per style/color`],
    ];

    autoTable(doc, {
      startY: tableStartY,
      head: [['Garment Specification', 'Production Details']],
      body: specsData,
      theme: 'grid',
      headStyles: {
        fillColor: [30, 30, 30],
        textColor: [255, 255, 255],
        font: 'helvetica',
        fontStyle: 'bold',
        fontSize: 9,
      },
      styles: {
        fontSize: 8.5,
        textColor: [40, 40, 40],
        cellPadding: 3,
        lineColor: [225, 225, 225],
        lineWidth: 0.2,
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 55, textColor: [70, 70, 70] },
        1: { cellWidth: 'auto' },
      },
      margin: { left: 15, right: 15 },
    });

    // Running Footer
    const finalY = pageHeight - 12;
    doc.setDrawColor(220, 220, 220);
    doc.line(15, finalY - 4, pageWidth - 15, finalY - 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...mutedGray);
    doc.text(`iQueen Lifestyle Export Catalogue  •  Item ${i + 1} of ${products.length}`, 15, finalY);
    doc.text(`Page ${i + 2}`, pageWidth - 15, finalY, { align: 'right' });
  }

  return doc.output('blob');
}
