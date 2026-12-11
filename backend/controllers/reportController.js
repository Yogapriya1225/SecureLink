import SecurityReport from '../models/SecurityReport.js';
import ThreatAnalysis from '../models/ThreatAnalysis.js';
import { buildContent, renderPdf, storePdf, fetchPdf } from '../services/reportService.js';
import { assertCloudinary, deleteAsset } from '../config/cloudinary.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findAccessible, paginate, searchRegex, isStaff } from '../utils/query.js';

const isAdmin = (u) => u.role === 'admin';
const view = (report) => {
  const data = report.toObject();
  delete data.report_file_id;
  return data;
};

export const createReport = asyncHandler(async (req, res) => {
  const { threat_analysis_id, report_title, report_type } = req.valid.body;
  const analysis = await findAccessible(ThreatAnalysis, threat_analysis_id, req.user, { name: 'Threat analysis' });
  assertCloudinary();
  const content = buildContent(analysis, report_type);
  const file = await storePdf(await renderPdf(report_title, content), `${analysis._id}-${Date.now()}`);
  try {
    const report = await SecurityReport.create({
      user_id: req.user._id, threat_analysis_id, report_title, report_type, report_content: content,
      report_file_url: file.secure_url, report_file_id: file.public_id,
    });
    res.status(201).json({ success: true, data: view(report) });
  } catch (error) {
    await deleteAsset(file.public_id, { resource_type: 'raw', type: 'private' }); // no orphan files
    throw error;
  }
});

export const listReports = asyncHandler(async (req, res) => {
  const { report_type, search, ...page } = req.valid.query;
  const filter = isStaff(req.user) ? {} : { user_id: req.user._id };
  if (report_type) filter.report_type = report_type;
  if (search) filter.report_title = searchRegex(search);
  const result = await paginate(SecurityReport, filter, page);
  res.json({ success: true, ...result, data: result.data.map(view) });
});

export const getReport = asyncHandler(async (req, res) => {
  const report = await findAccessible(SecurityReport, req.valid.params.id, req.user, { name: 'Report' });
  await report.populate('threat_analysis_id');
  res.json({ success: true, data: view(report) });
});

export const downloadReport = asyncHandler(async (req, res) => {
  const report = await findAccessible(SecurityReport, req.valid.params.id, req.user, { name: 'Report' });
  const pdf = await fetchPdf(report.report_file_id);
  res.type('application/pdf').attachment(`securelink-report-${report._id}.pdf`).send(pdf);
});

export const updateReport = asyncHandler(async (req, res) => {
  const report = await findAccessible(SecurityReport, req.valid.params.id, req.user, { allow: isAdmin, name: 'Report' });
  report.set(req.valid.body); // the schema only accepts report_title
  await report.save();
  res.json({ success: true, data: view(report) });
});

export const deleteReport = asyncHandler(async (req, res) => {
  const report = await findAccessible(SecurityReport, req.valid.params.id, req.user, { allow: isAdmin, name: 'Report' });
  await report.deleteOne();
  await deleteAsset(report.report_file_id, { resource_type: 'raw', type: 'private' });
  res.json({ success: true, message: 'Report deleted' });
});
