// Builds a PDF in memory and stores it privately in Cloudinary (nothing on local disk).
import PDFDocument from 'pdfkit';
import cloudinary, { uploadBuffer, assertCloudinary } from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export function buildContent(analysis, type) {
  const lines = [
    `URL: ${analysis.normalized_url}`,
    `Classification: ${analysis.threat_level}`,
    `Threat score: ${analysis.threat_score}/100`,
    `Detection method: ${analysis.detection_method}`,
    `Summary: ${analysis.analysis_summary}`,
  ];
  if (type === 'detailed') {
    lines.push('Indicators:');
    const list = analysis.detected_indicators.map((i) => `- ${i.code}: ${i.description}`);
    lines.push(...(list.length ? list : ['- None detected']));
  }
  if (analysis.reviewed_at) lines.push(`Analyst review note: ${analysis.review_note || '(none)'}`);
  return lines.join('\n');
}

export function renderPdf(title, content) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.fontSize(18).text('SecureLink Security Report').moveDown(0.5);
    doc.fontSize(13).text(title).fontSize(9).text(`Generated: ${new Date().toISOString()}`).moveDown();
    doc.fontSize(11).text(content).moveDown();
    doc.fontSize(9).text('Automated analysis of the URL text. It does not guarantee that a URL is safe or malicious.');
    doc.end();
  });
}

export const storePdf = (buffer, publicId) =>
  uploadBuffer(buffer, { resource_type: 'raw', type: 'private', folder: 'securelink/reports', public_id: `${publicId}.pdf` });

// Fetches OUR OWN file from Cloudinary using a short-lived signed link.
export async function fetchPdf(publicId) {
  assertCloudinary();
  const url = cloudinary.utils.private_download_url(publicId, '', {
    resource_type: 'raw', type: 'private', expires_at: Math.floor(Date.now() / 1000) + 60,
  });
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    const reason = response.headers.get('x-cld-error') || `HTTP ${response.status}`;
    logger.error('Cloudinary download failed', new Error(reason));
    throw new ApiError(502, `Cloudinary download failed: ${reason}`);
  }
  return Buffer.from(await response.arrayBuffer());
}
