const multer = require('multer');
const path = require('path');
const fs = require('fs');

const createStorage = (folder) => multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads', folder);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (allowedTypes) => (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${ext} not allowed. Allowed: ${allowedTypes.join(', ')}`), false);
  }
};

const imageTypes = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
const videoTypes = ['.mp4', '.webm', '.avi', '.mov', '.mkv'];

// ============================================
// FIX: Missing quote mark before .docx
// ============================================
const documentTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.csv'];

const codeTypes = ['.v', '.sv', '.vhd', '.vhdl', '.sp', '.spice', '.c', '.cpp', '.h', '.py', '.js'];
const archiveTypes = ['.zip', '.tar', '.gz', '.rar'];
const allTypes = [...imageTypes, ...videoTypes, ...documentTypes, ...codeTypes, ...archiveTypes];

// ============================================
// KYC UPLOADER - Added for KYC documents
// ============================================
const kycTypes = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.doc', '.docx'];

const uploaders = {
  courses: multer({ storage: createStorage('courses'), fileFilter: fileFilter(allTypes), limits: { fileSize: 500 * 1024 * 1024 } }),
  profiles: multer({ storage: createStorage('profiles'), fileFilter: fileFilter(imageTypes), limits: { fileSize: 5 * 1024 * 1024 } }),
  assignments: multer({ storage: createStorage('assignments'), fileFilter: fileFilter(allTypes), limits: { fileSize: 100 * 1024 * 1024 } }),
  certificates: multer({ storage: createStorage('certificates'), fileFilter: fileFilter([...imageTypes, '.pdf']), limits: { fileSize: 20 * 1024 * 1024 } }),
  ads: multer({ storage: createStorage('ads'), fileFilter: fileFilter([...imageTypes, ...videoTypes]), limits: { fileSize: 50 * 1024 * 1024 } }),
  hr: multer({ storage: createStorage('hr'), fileFilter: fileFilter([...documentTypes, ...imageTypes]), limits: { fileSize: 20 * 1024 * 1024 } }),
  resources: multer({ storage: createStorage('resources'), fileFilter: fileFilter(allTypes), limits: { fileSize: 100 * 1024 * 1024 } }),
  // ============================================
  // KYC UPLOADER - ADD THIS
  // ============================================
  kyc: multer({ 
    storage: createStorage('kyc'), 
    fileFilter: fileFilter(kycTypes), 
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB max
  }),
};

const getFileUrl = (req, file) => {
  const relativePath = file.path.split('uploads')[1];
  return `/uploads${relativePath.replace(/\\/g, '/')}`;
};

module.exports = { uploaders, getFileUrl };