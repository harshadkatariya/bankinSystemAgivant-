CREATE TABLE IF NOT EXISTS pending_requests (
    id UUID PRIMARY KEY,
    customer_id VARCHAR(255) NOT NULL,
    old_name VARCHAR(255) NOT NULL,
    new_name VARCHAR(255) NOT NULL,
    extracted_old_name VARCHAR(255),
    extracted_new_name VARCHAR(255),
    confidence_score INTEGER,
    summary TEXT,
    status VARCHAR(50) DEFAULT 'AI_VERIFIED_PENDING_HUMAN',
    file_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
