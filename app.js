const express = require('express');
const multer = require('multer');
const { PDFParse } = require('pdf-parse');  // v2: Named exportconsole.log('PDF Parse Type:', typeof pdf);  // Should log "function"—if "object" or "undefined", install issue
const fs = require('fs');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' }); // Temp dir for uploads

// Middleware for JSON parsing
app.use(express.json());

// Function to flag and redact sensitive data (ties to JD's validation project)
function flagSensitive(text) {
  const keywords = ['SSN', 'confidential', 'credit_card', 'trade_secret', 'email']; // JD-inspired sensitives
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  const findings = [];
  
  // Check keywords
  keywords.forEach(kw => {
    const matches = (text.match(new RegExp(kw, 'gi')) || []).length;
    if (matches > 0) findings.push({ type: 'keyword', word: kw, count: matches });
  });
  
  // Check emails
  const emails = text.match(emailRegex) || [];
  if (emails.length > 0) {
    findings.push({ type: 'pattern', word: 'email', count: emails.length, examples: emails.slice(0, 3) });
  }
  
  // Redact: Replace with [REDACTED]
  let redactedText = text;
  keywords.forEach(kw => {
    redactedText = redactedText.replace(new RegExp(kw, 'gi'), '[REDACTED]');
  });
  redactedText = redactedText.replace(emailRegex, '[REDACTED]');
  
  return { hasSensitive: findings.length > 0, findings, redactedText };
}

// POST /extract: Upload and process PDF
app.post('/extract', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No PDF uploaded' });
    
    const dataBuffer = fs.readFileSync(req.file.path);
    
    // v2: Instantiate PDFParse
    const parser = new PDFParse({ data: dataBuffer });
    const data = await parser.getText();
    const extractedText = data.text;
    
    // Flag sensitives
    const { hasSensitive, findings, redactedText } = flagSensitive(extractedText);
    
    await parser.destroy();  // v2: Free memory
    
    // Cleanup
    fs.unlinkSync(req.file.path);
    
    res.json({
      success: true,
      extractedText: redactedText,
      originalLength: extractedText.length,
      hasSensitive,
      findings,
      message: hasSensitive ? 'Sensitive data flagged—review before LLM use' : 'Clean extraction for GenAI processing'
    });
  } catch (error) {
    res.status(500).json({ error: 'Extraction failed: ' + error.message });
  }
});
// GET /health: Quick server check
app.get('/health', (req, res) => res.json({ status: 'OK', readyFor: 'Mavs.ai Trainee Product Engineer demo' }));

// GET /extract-mock: Test with local mock.pdf (add one!)
app.get('/extract-mock', async (req, res) => {
  try {
    const mockPath = path.join(__dirname, 'mock.pdf');
    if (!fs.existsSync(mockPath)) return res.status(404).json({ error: 'Add mock.pdf to project root first!' });
    
    const dataBuffer = fs.readFileSync(mockPath);
    
    // v2: Instantiate PDFParse
    const parser = new PDFParse({ data: dataBuffer });
    const data = await parser.getText();
    const extractedText = data.text;
    
    // Flag sensitives (your function—unchanged)
    const { hasSensitive, findings, redactedText } = flagSensitive(extractedText);
    
    await parser.destroy();  // v2: Free memory
    
    res.json({
      success: true,
      extractedText: redactedText,
      hasSensitive,
      findings,
      message: hasSensitive ? 'Sensitive data flagged' : 'Clean'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// GET /: Welcome page (fixes "Cannot GET /")
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head><title>Mavs.ai Secure PDF Extractor by Sakshi</title></head>
      <body style="font-family: Arial; text-align: center; padding: 50px; background: #f0f8ff;">
        <h1>🚀 Secure PDF Extractor Demo</h1>
        <p><strong>Built for Mavs.ai Trainee Product Engineer Role</strong></p>
        <p>Extracts text from PDFs (like your JD!) and flags/redacts sensitive data for safe GenAI/LLM use.</p>
        <p>Ties to Sample Projects: Validation of Business Sensitive Data + PDF Extraction.</p>
        <ul style="list-style: none; padding: 0;">
          <li><a href="/health" style="color: #007bff; text-decoration: none; font-size: 18px;">🔍 Health Check</a></li>
          <li><a href="/extract-mock" style="color: #007bff; text-decoration: none; font-size: 18px;">📄 Extract & Flag JD Mock PDF</a></li>
        </ul>
        <p><em>Upload your own: POST /extract via Thunder Client (form-data, key: 'pdf').</em></p>
        <hr style="border: 1px solid #ddd;">
        <small>By Sakshi Khalate | Ready for Monday Pool Drive 🚀</small>
      </body>
    </html>
  `);
});
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT} – Upload a PDF and extract securely!`));