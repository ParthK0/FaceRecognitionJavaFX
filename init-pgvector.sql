-- =====================================================
-- AetherFace.ai - Modern PostgreSQL Schema with pgvector
-- =====================================================

-- Enable pgvector extension for high-performance vector similarity search
CREATE EXTENSION IF NOT EXISTS vector;

-- Courses Table
CREATE TABLE IF NOT EXISTS courses (
    course_id SERIAL PRIMARY KEY,
    course_code VARCHAR(20) NOT NULL UNIQUE,
    course_name VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    credits INT DEFAULT 3,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Students Table
CREATE TABLE IF NOT EXISTS students (
    student_id SERIAL PRIMARY KEY,
    admission_number VARCHAR(50) NOT NULL UNIQUE,
    roll_number VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    course_id INT REFERENCES courses(course_id) ON DELETE SET NULL,
    semester INT NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    facial_data_path VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_students_roll_number ON students (roll_number);

-- Face Embeddings Table with Native 512-dim Vector Storage & HNSW Indexing
CREATE TABLE IF NOT EXISTS face_embeddings (
    embedding_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    embedding_vector vector(512) NOT NULL,
    embedding_model VARCHAR(50) DEFAULT 'ArcFace-ONNX',
    embedding_dimension INT DEFAULT 512,
    quality_score FLOAT DEFAULT 0.0,
    encrypted_vault_data BYTEA,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- HNSW Vector Index for Sub-Millisecond Cosine Similarity Search
CREATE INDEX IF NOT EXISTS idx_face_embeddings_hnsw 
ON face_embeddings 
USING hnsw (embedding_vector vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Attendance Records Table
CREATE TABLE IF NOT EXISTS attendance (
    attendance_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    course_id INT REFERENCES courses(course_id) ON DELETE SET NULL,
    attendance_date DATE NOT NULL,
    attendance_time TIME NOT NULL,
    status VARCHAR(20) DEFAULT 'PRESENT',
    confidence_score FLOAT DEFAULT 0.0,
    verification_method VARCHAR(50) DEFAULT 'FACENET_DEEP_LEARNING',
    device_id VARCHAR(50) DEFAULT 'DEVICE_001',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_attendance_student_course_date UNIQUE NULLS NOT DISTINCT (student_id, course_id, attendance_date)
);

-- Composite Index for Fast Range and Date Queries
CREATE INDEX IF NOT EXISTS idx_attendance_date_time
ON attendance (attendance_date DESC, attendance_time DESC);

-- Recognition Logs Table
CREATE TABLE IF NOT EXISTS recognition_logs (
    log_id SERIAL PRIMARY KEY,
    student_id INT REFERENCES students(student_id) ON DELETE SET NULL,
    recognition_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    confidence_score FLOAT NOT NULL,
    recognition_result VARCHAR(20) DEFAULT 'Unknown',
    detection_method VARCHAR(50) DEFAULT 'RetinaFace',
    recognition_method VARCHAR(50) DEFAULT 'ArcFace-ONNX',
    camera_id VARCHAR(50) DEFAULT 'CAM_MAIN'
);

-- System Users (RBAC) Table
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) DEFAULT 'FACULTY',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Leave Requests Table (Student Self-Service Portal)
CREATE TABLE IF NOT EXISTS leave_requests (
    id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    document_url VARCHAR(500),
    status VARCHAR(20) DEFAULT 'PENDING',
    reviewed_by INT REFERENCES users(user_id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_leave_requests_student ON leave_requests (student_id, status);

-- Seed Initial Academic Courses
INSERT INTO courses (course_code, course_name, department, credits) VALUES
('CS101', 'Introduction to Computer Science', 'Computer Science', 4),
('CS202', 'Data Structures and Algorithms', 'Computer Science', 4),
('AI301', 'Artificial Intelligence & Neural Networks', 'AI & Data Science', 3)
ON CONFLICT (course_code) DO NOTHING;

-- Seed Default Admin User (Password: admin123, BCrypt hashed)
INSERT INTO users (username, password_hash, full_name, role) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVKIUi', 'System Administrator', 'ADMIN')
ON CONFLICT (username) DO NOTHING;

-- =====================================================
-- Multi-Tenant College Administration Platform Schema
-- =====================================================

CREATE TABLE IF NOT EXISTS colleges (
    college_id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(30),
    address VARCHAR(500),
    city VARCHAR(100),
    state VARCHAR(100),
    logo_url VARCHAR(500),
    subscription_plan VARCHAR(50) DEFAULT 'pro',
    max_students INT DEFAULT 1000,
    is_verified BOOLEAN DEFAULT TRUE,
    admin_password VARCHAR(255) NOT NULL,
    admin_name VARCHAR(100) DEFAULT 'Institution Admin',
    matching_threshold FLOAT DEFAULT 0.85,
    liveness_policy VARCHAR(50) DEFAULT 'strict',
    timezone VARCHAR(100) DEFAULT 'Asia/Kolkata (UTC+05:30)',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS departments (
    department_id BIGSERIAL PRIMARY KEY,
    college_id BIGINT NOT NULL REFERENCES colleges(college_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(30) NOT NULL,
    head_name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_dept_college_code UNIQUE (college_id, code)
);

CREATE TABLE IF NOT EXISTS faculty (
    faculty_id BIGSERIAL PRIMARY KEY,
    college_id BIGINT NOT NULL REFERENCES colleges(college_id) ON DELETE CASCADE,
    department_id BIGINT REFERENCES departments(department_id) ON DELETE SET NULL,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(30),
    designation VARCHAR(100) DEFAULT 'Assistant Professor',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_departments_college ON departments(college_id);
CREATE INDEX IF NOT EXISTS idx_faculty_college ON faculty(college_id);
