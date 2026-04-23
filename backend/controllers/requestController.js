const db = require('../db');
const { v4: uuidv4 } = require('uuid');
const ocrService = require('../services/ocrService');
const aiService = require('../services/aiService');
const scoringService = require('../services/scoringService');
const summaryService = require('../services/summaryService');

exports.createRequest = async (req, res) => {
  try {
    const { customerId, oldName, newName } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'File is required' });
    }

    console.log(`[POST /api/request] Received request for Customer: ${customerId}`);
    
    // OCR
    const ocrText = await ocrService.performOCR(file.path);
    
    // AI Extract
    const { extractedOldName, extractedNewName } = aiService.extractNames(ocrText);
    
    // Score
    const confidence = scoringService.calculateConfidence(oldName, newName, extractedOldName, extractedNewName);
    
    // Summary
    const summary = summaryService.generateSummary(confidence, oldName, newName, extractedOldName, extractedNewName);

    // Save to DB
    const id = uuidv4();
    const query = `
      INSERT INTO pending_requests 
      (id, customer_id, old_name, new_name, extracted_old_name, extracted_new_name, confidence_score, summary, file_path)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;
    const values = [id, customerId, oldName, newName, extractedOldName, extractedNewName, confidence, summary, file.path];
    
    const result = await db.query(query, values);

    console.log(`[POST /api/request] Success. ID: ${id}`);
    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(`[POST /api/request] Error:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.getPendingRequests = async (req, res) => {
  try {
    console.log(`[GET /api/pending] Fetching pending requests`);
    const query = `SELECT * FROM pending_requests WHERE status = 'AI_VERIFIED_PENDING_HUMAN' ORDER BY created_at DESC;`;
    const result = await db.query(query);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(`[GET /api/pending] Error:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.approveRequest = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`[POST /api/approve/:id] Approving request ${id}`);
    
    const query = `UPDATE pending_requests SET status = 'APPROVED' WHERE id = $1 RETURNING *;`;
    const result = await db.query(query, [id]);
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Simulate RPS system update
    console.log(`[SYSTEM SIMULATION] RPS Update Triggered: Name updated for Customer ${result.rows[0].customer_id} to ${result.rows[0].new_name}`);

    res.status(200).json({ message: 'Approved successfully', data: result.rows[0] });
  } catch (error) {
    console.error(`[POST /api/approve/:id] Error:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

exports.rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`[POST /api/reject/:id] Rejecting request ${id}`);
    
    const query = `UPDATE pending_requests SET status = 'REJECTED' WHERE id = $1 RETURNING *;`;
    const result = await db.query(query, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }

    res.status(200).json({ message: 'Rejected successfully', data: result.rows[0] });
  } catch (error) {
    console.error(`[POST /api/reject/:id] Error:`, error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
