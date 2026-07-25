const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');
const { Certificate, CertificateTemplate, Enrollment, Notification } = require('../models');
const Course = require('../models/Course');
const User = require('../models/User');

const generateCertificatePDF = async (data) => {
  try {
    const PDFDocument = require('pdfkit');
    const certDir = path.join(__dirname, '../../uploads/certificates');
    if (!fs.existsSync(certDir)) fs.mkdirSync(certDir, { recursive: true });

    const filename = `cert-${data.certificateId}.pdf`;
    const filepath = path.join(certDir, filename);
    const doc = new PDFDocument({ size: [1200, 800], layout: 'landscape' });
    const stream = fs.createWriteStream(filepath);
    doc.pipe(stream);

    // Background gradient (simulate)
    doc.rect(0, 0, 1200, 800).fill('#1a1a2e');
    doc.rect(0, 0, 1200, 20).fill('#6366f1');
    doc.rect(0, 780, 1200, 20).fill('#6366f1');
    doc.rect(0, 0, 20, 800).fill('#6366f1');
    doc.rect(1180, 0, 20, 800).fill('#6366f1');

    doc.fillColor('#ffffff');
    doc.fontSize(48).font('Helvetica-Bold').text('SMaRT Simulator', 0, 60, { align: 'center' });
    doc.fontSize(24).font('Helvetica').fillColor('#a5b4fc').text('Semiconductor Learning & Research Technology', 0, 120, { align: 'center' });

    doc.fontSize(18).fillColor('#e2e8f0').text('CERTIFICATE OF COMPLETION', 0, 180, { align: 'center' });
    doc.moveTo(200, 215).lineTo(1000, 215).stroke('#6366f1');

    doc.fontSize(22).fillColor('#c7d2fe').text('This is to certify that', 0, 240, { align: 'center' });
    doc.fontSize(42).font('Helvetica-Bold').fillColor('#ffffff').text(data.studentName, 0, 280, { align: 'center' });
    doc.moveTo(300, 340).lineTo(900, 340).stroke('#6366f1');

    doc.fontSize(20).font('Helvetica').fillColor('#c7d2fe').text('has successfully completed', 0, 360, { align: 'center' });
    doc.fontSize(30).font('Helvetica-Bold').fillColor('#a5b4fc').text(data.courseName, 0, 400, { align: 'center', width: 1200 });

    doc.fontSize(16).fillColor('#94a3b8').text(`Completion Date: ${new Date(data.completionDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}`, 0, 470, { align: 'center' });
    if (data.grade) doc.text(`Grade: ${data.grade}`, 0, 500, { align: 'center' });

    // Instructor signature area
    doc.fontSize(14).fillColor('#94a3b8').text(data.instructorName || 'Course Instructor', 200, 640, { align: 'left' });
    doc.moveTo(150, 630).lineTo(450, 630).stroke('#6366f1');
    doc.text('Instructor', 200, 660);

    // Certificate ID
    doc.fontSize(12).fillColor('#64748b').text(`Certificate ID: ${data.certificateId}`, 0, 700, { align: 'center' });
    doc.text(`Verify at: ${data.verificationUrl}`, 0, 720, { align: 'center' });

    // QR Code placement (right side)
    if (data.qrCodePath) {
      try { doc.image(data.qrCodePath, 980, 600, { width: 120, height: 120 }); } catch {}
    }

    doc.end();
    await new Promise((resolve, reject) => { stream.on('finish', resolve); stream.on('error', reject); });
    return `/uploads/certificates/${filename}`;
  } catch (err) {
  
    return null;
  }
};

exports.autoIssueCertificate = async (userId, courseId) => {
  try {
    const existing = await Certificate.findOne({ userId, courseId });
    if (existing) return existing;

    const [user, course, enrollment] = await Promise.all([
      User.findById(userId),
      Course.findById(courseId).populate('instructorId', 'firstName lastName').populate('certificateTemplate'),
      Enrollment.findOne({ userId, courseId }),
    ]);

    if (!course?.certificateEnabled || !user || !enrollment) return null;

    const certId = `CERT-${uuidv4().split('-')[0].toUpperCase()}-${Date.now()}`;
    const verificationUrl = `${process.env.FRONTEND_URL}/verify/${certId}`;

    // Generate QR code
    const qrDir = path.join(__dirname, '../../uploads/certificates');
    if (!fs.existsSync(qrDir)) fs.mkdirSync(qrDir, { recursive: true });
    const qrPath = path.join(qrDir, `qr-${certId}.png`);
    await QRCode.toFile(qrPath, verificationUrl, { width: 200, color: { dark: '#6366f1', light: '#ffffff' } });

    const certData = {
      certificateId: certId,
      studentName: `${user.firstName} ${user.lastName}`,
      courseName: course.title,
      instructorName: course.instructorId ? `${course.instructorId.firstName} ${course.instructorId.lastName}` : 'SMaRT Simulator',
      completionDate: enrollment.completedAt || new Date(),
      grade: enrollment.grade || 'A',
      verificationUrl,
      qrCodePath: qrPath,
    };

    const pdfUrl = await generateCertificatePDF(certData);

    const certificate = await Certificate.create({
      certificateId: certId,
      userId,
      courseId,
      enrollmentId: enrollment._id,
      templateId: course.certificateTemplate?._id,
      studentName: certData.studentName,
      courseName: certData.courseName,
      instructorName: certData.instructorName,
      completionDate: certData.completionDate,
      grade: certData.grade,
      pdfUrl,
      qrCode: `/uploads/certificates/qr-${certId}.png`,
      verificationUrl,
      issuedAt: new Date(),
    });

    await Enrollment.findOneAndUpdate({ userId, courseId }, { certificateId: certificate._id, certificateIssued: true });
    await Notification.create({ userId, title: '🎉 Certificate Issued!', message: `Your certificate for "${course.title}" is ready to download.`, type: 'success', link: `/student/certificates` });

    return certificate;
  } catch (err) {

    return null;
  }
};

exports.getCertificates = async (req, res) => {
  try {


    const query = req.user.role === 'student'
      ? { userId: req.user._id }
      : {};



    const certs = await Certificate.find(query);

   

    res.json({
      success: true,
      data: certs,
    });

  } catch (err) {
   

    res.status(500).json({
      success: false,
      message: err.message,
      stack: err.stack,
    });
  }
};

exports.verifyCertificate = async (req, res) => {
  try {
  

    const cert = await Certificate.findOne({
      certificateId: req.params.certId,
    });



    if (!cert) {
      return res.status(404).json({
        success: false,
        message: "Certificate not found",
      });
    }

    const populated = await Certificate.findById(cert._id)
      .populate("userId", "firstName lastName")
      .populate("courseId", "title");

   

    if (populated.isRevoked) {
      return res.status(400).json({
        success: false,
        isValid: false,
        message: "Certificate has been revoked.",
      });
    }

    res.json({
      success: true,
      isValid: true,
      data: populated,
    });
  } catch (err) {
    

    res.status(500).json({
      success: false,
      message: err.message,
      stack: err.stack,
    });
  }
};

exports.issueCertificate = async (req, res) => {
  try {
    const { userId, courseId } = req.body;
    const cert = await exports.autoIssueCertificate(userId, courseId);
    if (!cert) return res.status(400).json({ success: false, message: 'Could not issue certificate.' });
    res.json({ success: true, message: 'Certificate issued.', data: cert });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.revokeCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findByIdAndUpdate(req.params.id, { isRevoked: true, revokedAt: new Date(), revokedBy: req.user._id }, { new: true });
    if (!cert) return res.status(404).json({ success: false, message: 'Certificate not found.' });
    res.json({ success: true, message: 'Certificate revoked.', data: cert });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createTemplate = async (req, res) => {
  try {
    const template = await CertificateTemplate.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: template });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTemplates = async (req, res) => {
  try {
    const templates = await CertificateTemplate.find().populate('createdBy', 'firstName lastName');
    res.json({ success: true, data: templates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
