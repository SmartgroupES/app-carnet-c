-- schema.sql
-- Migración para D1 - Carnet C PWA

-- Historial de accesos: registra cada entrada a la app por email
CREATE TABLE IF NOT EXISTS access_log (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    accessed_at DATETIME NOT NULL,
    section TEXT,
    action TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    email TEXT PRIMARY KEY,
    exam_date TEXT,
    availability_level TEXT CHECK(availability_level IN ('total', 'high', 'low')),
    password_hash TEXT,
    is_first_login INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tests (
    id TEXT PRIMARY KEY,
    name TEXT,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    unique_hash TEXT UNIQUE,
    folder TEXT,
    image_url TEXT,
    question_text TEXT,
    options_json TEXT,
    correct_index INTEGER,
    correct_answer TEXT,
    explanation TEXT,
    status_global TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(email)
);

CREATE TABLE IF NOT EXISTS test_questions_mapping (
    test_id TEXT,
    question_id TEXT,
    user_id TEXT,
    user_answer TEXT,
    status_in_this_test TEXT,
    PRIMARY KEY (test_id, question_id, user_id),
    FOREIGN KEY (test_id) REFERENCES tests(id),
    FOREIGN KEY (question_id) REFERENCES questions(id),
    FOREIGN KEY (user_id) REFERENCES users(email)
);

CREATE TABLE IF NOT EXISTS question_helps (
    id TEXT PRIMARY KEY,
    question_id TEXT,
    help_image_url TEXT,
    help_text TEXT,
    FOREIGN KEY (question_id) REFERENCES questions(id)
);

CREATE TABLE IF NOT EXISTS daily_progress (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    date TEXT,
    questions_reviewed_count INTEGER DEFAULT 0,
    target_questions_count INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(email)
);
