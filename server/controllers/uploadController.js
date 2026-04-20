const multer = require('multer');
const path = require('path');

// Storage configuration
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

// Init upload
const upload = multer({
  storage,
  limits: { fileSize: 5000000 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

// Check File Type
function checkFileType(file, cb) {
  // Allowed ext
  const filetypes = /jpeg|jpg|png|gif|pdf|mp4/;
  // Check ext
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  // Check mime
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb('Error: Images, PDFs and Videos Only!');
  }
}

exports.uploadMedia = upload.single('media');
exports.uploadMultipleMedia = upload.array('media', 5);

exports.uploadController = (req, res) => {
  if (req.file) {
    res.send({ url: `/uploads/${req.file.filename}` });
  } else if (req.files) {
    const urls = req.files.map(file => `/uploads/${file.filename}`);
    res.send({ urls });
  } else {
    res.status(400).send('No file uploaded.');
  }
};
