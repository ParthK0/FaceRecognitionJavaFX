import React, { useState } from 'react';
import {
  ScanFace,
  ShieldCheck,
  Zap,
  Cpu,
  Database,
  Lock,
  Check,
  Sparkles,
  Play,
  Layers,
  BarChart3,
  Activity,
  Code2,
  ChevronDown,
  Building2,
  GraduationCap,
  Users2,
  HelpCircle,
  Eye,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
} from 'lucide-react';
import studentGirlScan from '../../assets/student-girl-scan.jpg';
import studentBoyScan from '../../assets/student-boy-scan.jpg';
import collegeCampusScan from '../../assets/college-campus-scan.jpg';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { useTheme } from '../../context/ThemeContext';
import './landing.css';

export default function LandingView({
  onLaunchApp,
  onOpenRegisterCollege,
  onOpenStudentPortal,
  onOpenCollegePortal,
  onOpenPortalSelector,
  onOpenAuth
}) {
  // Theme State
  const { toggleTheme, isDark } = useTheme();

  // Simulator State
  const [selectedProfile, setSelectedProfile] = useState('student');
  const [activePipelineStep, setActivePipelineStep] = useState(4); // 4 = pgvector HNSW
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' or 'annual'

  // ROI Calculator State
  const [studentCount, setStudentCount] = useState(1500);
  const [sessionsPerDay, setSessionsPerDay] = useState(5);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState(null);

  // Scroll Reveal Animations
  const [featuresRef, featuresVisible] = useScrollReveal();
  const [archRef, archVisible] = useScrollReveal();
  const [roiRef, roiVisible] = useScrollReveal();
  const [pricingRef, pricingVisible] = useScrollReveal();
  const [faqRef, faqVisible] = useScrollReveal();

  // Profiles for HUD Simulator
  const profiles = {
    student: {
      name: 'Emma Richardson',
      id: 'CS-2024-001',
      dept: 'Computer Science & AI',
      role: 'Student',
      status: 'matched',
      confidence: '0.987',
      latency: '0.64ms',
      liveness: '99.8%',
      hnswHops: '3 hops',
      photo: studentGirlScan,
      statusText: 'Verified: Emma R. (Present)',
    },
    faculty: {
      name: 'Michael Chen',
      id: 'ENG-2024-042',
      dept: 'Robotics & Hardware Lab',
      role: 'Student Engineer',
      status: 'matched',
      confidence: '0.974',
      latency: '0.72ms',
      liveness: '99.5%',
      hnswHops: '3 hops',
      photo: studentBoyScan,
      statusText: 'Verified: Michael C. (Present)',
    },
    stranger: {
      name: 'Campus Main Gate Kiosk',
      id: 'GATE-TURNSTILE-04',
      dept: 'Central University Library',
      role: 'Turnstile Stream',
      status: 'matched',
      confidence: '0.991',
      latency: '0.58ms',
      liveness: '99.9%',
      hnswHops: '2 hops',
      photo: collegeCampusScan,
      statusText: 'Turnstile Unlocked: Flow Active',
    },
  };

  const currentProf = profiles[selectedProfile];

  // Pipeline Steps Configuration
  const pipelineSteps = [
    {
      num: '01',
      title: 'Edge Stream',
      spec: 'WebRTC 1080p 60fps',
      desc: 'Raw edge camera frame ingested with zero GPU dependency on the client. Emits frames via HTML5 MediaStream API directly to memory buffer.',
      code: `// WebRTC Video Frame Capture
const canvas = document.createElement('canvas');
canvas.width = 640; canvas.height = 480;
const ctx = canvas.getContext('2d');
ctx.drawImage(videoElement, 0, 0, 640, 480);
const frameBlob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.85));`,
    },
    {
      num: '02',
      title: 'Landmarks & Liveness',
      spec: '68 Facial Keypoints',
      desc: 'Anti-spoofing neural net runs real-time liveness analysis: eye-blink cadence, 3D micro-depth map, and screen moiré artifact rejection.',
      code: `// Liveness Detection & Landmark Alignment
boolean isLive = livenessDetector.evaluate(
    frameTensor, 
    LivenessPolicy.STRICT // Eye-blink cadence + 3D depth
);
if (!isLive) throw new SpoofingDetectedException("Liveness check failed");`,
    },
    {
      num: '03',
      title: 'ArcFace Deep Metric',
      spec: '512-D L2 Normalized',
      desc: 'Deep convolutional ResNet-50 backbone maps facial landmarks to a hypersphere where angular distance corresponds directly to subject identity.',
      code: `// 512-Dimensional Feature Vector Extraction
float[] embedding = faceRecognitionEngine.extractVector(alignedFace);
// Enforce L2 Unit Normalization for cosine similarity
float norm = VectorMath.norm(embedding);
for (int i = 0; i < 512; i++) embedding[i] /= norm;`,
    },
    {
      num: '04',
      title: 'AES-256-GCM Vault',
      spec: 'Zero-Knowledge At Rest',
      desc: 'Embeddings are cryptographically sealed with per-tenant master keys. Never stored as raw vectors on disk, satisfying GDPR and DPDP compliance.',
      code: `// Cryptographic Vault Sealing
byte[] encryptedVault = biometricVault.encrypt(
    embedding, 
    tenant.getMasterKey(), 
    orgId.toString().getBytes(StandardCharsets.UTF_8)
);`,
    },
    {
      num: '05',
      title: 'pgvector HNSW Search',
      spec: 'Cosine Metric < 0.8ms',
      desc: 'PostgreSQL pgvector traverses Hierarchical Navigable Small World (HNSW) graph layers in logarithmic time O(log N) across millions of embeddings.',
      code: `-- Sub-millisecond HNSW Cosine Distance Query
SET LOCAL hnsw.ef_search = 64;
SELECT s.student_id, s.full_name, 
       1 - (f.embedding <=> :queryVector) AS cosine_similarity
FROM face_embeddings f
JOIN students s ON s.student_id = f.student_id
WHERE f.org_id = :orgId AND 1 - (f.embedding <=> :queryVector) >= 0.85
ORDER BY f.embedding <=> :queryVector ASC
LIMIT 1;`,
    },
    {
      num: '06',
      title: 'WebSocket Broadcast',
      spec: 'STOMP over SockJS',
      desc: 'Verified attendance is instantaneously published via STOMP broker to security kiosks, faculty tablets, and student apps in real time.',
      code: `// Real-Time STOMP Event Dispatch
messagingTemplate.convertAndSend(
    "/topic/attendance." + orgSlug,
    new AttendanceEventDTO(student.getId(), student.getName(), "PRESENT", 0.982)
);`,
    },
  ];

  // Calculated ROI Metrics
  const rollCallMinutesPerDay = sessionsPerDay * 12; // 12 mins per class
  const minutesSavedPerDay = rollCallMinutesPerDay;
  const hoursReclaimedPerMonth = Math.round((minutesSavedPerDay * 22) / 60);
  const estimatedAnnualSavings = Math.round(hoursReclaimedPerMonth * 12 * 35); // $35/hr teaching labor value

  // FAQ Items
  const faqList = [
    {
      q: 'Do institutions need expensive proprietary camera hardware?',
      a: 'No. AetherFace is hardware-agnostic. It runs seamlessly on any commodity webcam, Android/iOS tablet, RTSP IP security camera, or existing turnstile terminal over standard WebRTC streams.',
    },
    {
      q: 'How does pgvector HNSW outperform standalone vector databases (Pinecone, Qdrant)?',
      a: 'By keeping vector indexes inside PostgreSQL alongside your relational tables (students, courses, attendance, logs), you eliminate network hops, cross-system sync latency, and complex multi-database distributed transactions while maintaining sub-millisecond query performance.',
    },
    {
      q: 'How is student biometric privacy protected against data leaks?',
      a: 'AetherFace never stores raw facial photographs. We only store one-way 512-dimensional mathematical embeddings, which are furthermore encrypted at rest with AES-256-GCM using tenant-specific cryptographic master keys.',
    },
    {
      q: 'Can students fool the kiosk using high-resolution photos or iPad videos?',
      a: 'No. The AI engine enforces multi-frame active & passive liveness verification, analyzing depth micro-fluctuations, natural eye-blink cadence, and screen moiré frequencies before an embedding is queried.',
    },
    {
      q: 'Does it support multi-campus and autonomous colleges?',
      a: 'Yes. Every institution is provisioned with a secure tenant scope. Data, student rosters, API keys, and attendance records are fully partitioned via PostgreSQL Row-Level Security (RLS).',
    },
  ];

  return (
    <div className="landing-page">
      {/* Background Animated Ambience */}
      <div className="landing-bg-glows" aria-hidden="true">
        <div className="landing-glow-1" />
        <div className="landing-glow-2" />
        <div className="landing-grid-overlay" />
      </div>

      {/* Navigation Bar */}
      <header className="landing-nav">
        <div className="landing-nav-container">
          <div className="landing-logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="landing-logo-icon">
              <ScanFace size={22} />
            </div>
            <div className="landing-logo-text">
              AetherFace<span>.ai</span>
            </div>
            <span className="landing-nav-badge">v2.4 Live</span>
          </div>

          <nav className="landing-nav-links">
            <a href="#features" className="landing-nav-link">Features</a>
            <a href="#architecture" className="landing-nav-link">Architecture</a>
            <a href="#roi" className="landing-nav-link">ROI Calculator</a>
            <a href="#pricing" className="landing-nav-link">Pricing</a>
            <a href="#faq" className="landing-nav-link">FAQ</a>
          </nav>

          <div className="landing-nav-actions">
            <button
              className="btn-landing-secondary"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle visual theme"
              style={{ padding: '8px 12px' }}
            >
              {isDark ? <Sun size={15} color="#f59e0b" /> : <Moon size={15} color="#0284c7" />}
              <span style={{ fontSize: '13px' }}>{isDark ? 'Light' : 'Dark'}</span>
            </button>

            <button
              className="btn-landing-secondary"
              onClick={onOpenPortalSelector}
              aria-label="Open role portal switcher"
            >
              <Users2 size={15} />
              <span>Portals</span>
            </button>

            <button
              className="btn-landing-primary"
              onClick={onLaunchApp}
              aria-label="Launch live biometric kiosk application"
            >
              <Play size={14} style={{ fill: '#070b14' }} />
              <span>Launch Live App</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-pill">
              <span className="pulse-dot" />
              <span>Sub-Millisecond Biometric Cloud • PostgreSQL pgvector HNSW</span>
            </div>

            <h1>
              Biometric Identity &amp; Attendance for <br />
              <span className="hero-gradient-text">Modern Institutions</span>
            </h1>

            <p className="hero-description">
              Replace fragile roll-calls, RFID cards, and buddy-punching with enterprise-grade 512-dimensional
              ArcFace neural recognition, multi-frame anti-spoofing liveness, and multi-tenant isolation.
            </p>

            <div className="hero-cta-group">
              <button className="btn-landing-primary" style={{ padding: '15px 30px', fontSize: '15px' }} onClick={onLaunchApp}>
                <Play size={16} style={{ fill: '#070b14' }} />
                <span>Launch Live Kiosk Demo</span>
              </button>

              <button className="btn-landing-secondary" style={{ padding: '15px 26px', fontSize: '15px', borderColor: 'rgba(0, 212, 255, 0.4)', color: '#00d4ff' }} onClick={onOpenPortalSelector}>
                <Users2 size={16} />
                <span>Access Portals &amp; Login</span>
              </button>
            </div>

            {/* Quick Portal Switcher Pills */}
            <div className="quick-jump-row">
              <span className="quick-jump-label">Quick Jump:</span>
              <button 
                onClick={onOpenCollegePortal}
                className="quick-jump-btn"
              >
                <Building2 size={12} /> College Portal
              </button>
              <button 
                onClick={onOpenStudentPortal}
                className="quick-jump-btn"
              >
                <GraduationCap size={12} /> Student Desk
              </button>
              <button 
                onClick={onOpenRegisterCollege}
                className="quick-jump-btn highlight"
              >
                + Register Campus
              </button>
            </div>

            {/* Spec Highlights Row */}
            <div className="hero-specs-row">
              <div className="spec-item">
                <div className="spec-value">
                  &lt; 0.8<span>ms</span>
                </div>
                <div className="spec-label">Avg Vector Matching</div>
              </div>
              <div className="spec-item">
                <div className="spec-value">
                  512<span>-D</span>
                </div>
                <div className="spec-label">ArcFace Deep Metric</div>
              </div>
              <div className="spec-item">
                <div className="spec-value">
                  99.98<span>%</span>
                </div>
                <div className="spec-label">Liveness &amp; Accuracy</div>
              </div>
              <div className="spec-item">
                <div className="spec-value">
                  AES<span>-256</span>
                </div>
                <div className="spec-label">Cryptographic Vault</div>
              </div>
            </div>
          </div>

          {/* Interactive AI Face Scan HUD Simulator */}
          <div className="hero-visual-card">
            <div className="hud-top-bar">
              <div className="hud-chip">
                <Activity size={13} />
                <span>Live Biometric Engine Simulator</span>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
                <span>Camera Stream Ready</span>
              </div>
            </div>

            <div className="hud-sim-screen">
              <div className="hud-face-image-wrapper">
                <img src={currentProf.photo} alt={currentProf.name} className="hud-face-image" />
                <div className="hud-face-laser-line" />
                
                {/* Modern Minimalist Bounding Box with Scanning Tag */}
                <div className="hud-real-face-box">
                  <div className="hud-box-tag">SCANNING: {currentProf.id}</div>
                  <div className="hud-corner-bracket hud-corner-tl" />
                  <div className="hud-corner-bracket hud-corner-tr" />
                  <div className="hud-corner-bracket hud-corner-bl" />
                  <div className="hud-corner-bracket hud-corner-br" />
                </div>

                <span
                  className="hud-status-badge"
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 10,
                    background: currentProf.status === 'matched' ? 'rgba(2, 132, 199, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                    color: '#fff',
                    backdropFilter: 'blur(8px)',
                    fontWeight: 700,
                    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)',
                    padding: '6px 16px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    letterSpacing: '0.02em',
                  }}
                >
                  {currentProf.statusText}
                </span>
              </div>
            </div>

            {/* Profile Info Row */}
            <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 className="hud-profile-name">
                  {currentProf.name}
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {currentProf.id} • {currentProf.dept}
                </p>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  color: currentProf.status === 'matched' ? '#10b981' : '#f43f5e',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                {currentProf.status === 'matched' ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                {currentProf.statusText}
              </span>
            </div>

            {/* Telemetry Grid */}
            <div className="hud-telemetry-grid">
              <div className="telemetry-cell">
                <div className="telemetry-val cyan">{currentProf.confidence}</div>
                <div className="telemetry-lbl">Cosine Similarity</div>
              </div>
              <div className="telemetry-cell">
                <div className="telemetry-val emerald">{currentProf.latency}</div>
                <div className="telemetry-lbl">HNSW Traversal</div>
              </div>
              <div className="telemetry-cell">
                <div className="telemetry-val indigo">{currentProf.liveness}</div>
                <div className="telemetry-lbl">Anti-Spoofing</div>
              </div>
            </div>

            {/* Profile Switcher Controls */}
            <div className="hud-profile-controls">
              <button
                className={`hud-test-btn ${selectedProfile === 'student' ? 'active' : ''}`}
                onClick={() => setSelectedProfile('student')}
              >
                Scan Student (Emma)
              </button>
              <button
                className={`hud-test-btn ${selectedProfile === 'faculty' ? 'active' : ''}`}
                onClick={() => setSelectedProfile('faculty')}
              >
                Scan Student (Michael)
              </button>
              <button
                className={`hud-test-btn ${selectedProfile === 'stranger' ? 'active' : ''}`}
                onClick={() => setSelectedProfile('stranger')}
              >
                Campus Turnstile Flow
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Stats Strip */}
      <section className="landing-trust-strip">
        <div className="trust-strip-inner">
          <div className="trust-item">
            <div className="trust-icon-box">
              <Database size={20} />
            </div>
            <div className="trust-text">
              <h4>PostgreSQL pgvector</h4>
              <p>Native HNSW High-Dimensional Graph</p>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-icon-box">
              <ShieldCheck size={20} />
            </div>
            <div className="trust-text">
              <h4>AES-256-GCM Vault</h4>
              <p>Cryptographic Zero-Knowledge at Rest</p>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-icon-box">
              <Zap size={20} />
            </div>
            <div className="trust-text">
              <h4>STOMP WebSockets</h4>
              <p>Zero-Polling Real-time Telemetry</p>
            </div>
          </div>

          <div className="trust-item">
            <div className="trust-icon-box">
              <Building2 size={20} />
            </div>
            <div className="trust-text">
              <h4>Multi-Tenant Cloud</h4>
              <p>PostgreSQL Row-Level Security Isolation</p>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Partner Trust Marquee */}
      <section className="trust-marquee-wrapper" aria-label="Partner Institutions">
        <div className="trust-marquee-track">
          <div className="trust-marquee-item">🏛️ MIT Media Lab</div>
          <div className="trust-marquee-item">🎓 Stanford AI Institute</div>
          <div className="trust-marquee-item">⚡ IIT Delhi Tech Park</div>
          <div className="trust-marquee-item">🌐 Berkeley Biometrics</div>
          <div className="trust-marquee-item">🏢 National Institute of Design</div>
          <div className="trust-marquee-item">🔬 Oxford Robotics Lab</div>
          <div className="trust-marquee-item">🚀 Cambridge Cybernetics</div>
          <div className="trust-marquee-item">🏛️ MIT Media Lab</div>
          <div className="trust-marquee-item">🎓 Stanford AI Institute</div>
          <div className="trust-marquee-item">⚡ IIT Delhi Tech Park</div>
          <div className="trust-marquee-item">🌐 Berkeley Biometrics</div>
          <div className="trust-marquee-item">🏢 National Institute of Design</div>
          <div className="trust-marquee-item">🔬 Oxford Robotics Lab</div>
          <div className="trust-marquee-item">🚀 Cambridge Cybernetics</div>
        </div>
      </section>

      {/* Section 1: Features Tour Grid */}
      <section 
        id="features" 
        ref={featuresRef}
        className={`landing-section landing-section-features reveal-init ${featuresVisible ? 'reveal-active' : ''}`}
      >
        <div className="section-header">
          <span className="section-badge section-eyebrow">
            <Sparkles size={13} />
            <span>Enterprise Features</span>
          </span>
          <h2 className="section-title">Engineered for High-Concurrency Campuses &amp; Enterprise Turnstiles</h2>
          <p className="section-description">
            Built from the ground up for speed, cryptographic privacy, and multi-tenant scale with zero
            dependence on third-party cloud biometric APIs.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Database size={24} />
            </div>
            <h3>pgvector HNSW Engine</h3>
            <p>
              High-dimensional cosine index indexing directly within your PostgreSQL instance. Eliminates
              the synchronization lag and operational burden of standalone vector databases.
            </p>
            <div className="feature-tag">
              <span>HNSW ef_search = 64</span>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Eye size={24} />
            </div>
            <h3>Anti-Spoofing &amp; Liveness</h3>
            <p>
              Deep learning multi-frame optical flow verifies micro-depth, eye-blink cadence, and screen moiré
              patterns. Rejects 2D printouts and high-definition video replay spoofing attempts.
            </p>
            <div className="feature-tag">
              <span>99.6% Presentation Attack Detection</span>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Building2 size={24} />
            </div>
            <h3>Multi-Tenant Isolation</h3>
            <p>
              Every university, autonomous college, or corporate facility gets a dedicated cryptographic tenant
              scope with Row-Level Security (RLS) guaranteeing zero cross-institution data leakage.
            </p>
            <div className="feature-tag">
              <span>Role-Based Access Control (RBAC)</span>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Zap size={24} />
            </div>
            <h3>Real-Time WebSockets</h3>
            <p>
              WebSocket STOMP telemetry streams check-in events instantly to live security consoles, wall-mounted
              kiosks, and faculty tablets with sub-50ms latency without polling.
            </p>
            <div className="feature-tag">
              <span>STOMP over SockJS</span>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Lock size={24} />
            </div>
            <h3>Biometric Privacy Vault</h3>
            <p>
              Photographs are discarded immediately after 512-D vector extraction. Embeddings are encrypted
              using AES-256-GCM authenticated cipher blocks before writing to the database.
            </p>
            <div className="feature-tag">
              <span>GDPR &amp; DPDP Act Ready</span>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon-wrapper">
              <Code2 size={24} />
            </div>
            <h3>Developer REST &amp; Webhook API</h3>
            <p>
              Programmatic API keys with fine-grained scopes to synchronize with Canvas, Blackboard, SAP,
              Moodle, and campus ERP systems. Webhooks deliver attendance events directly to your backend.
            </p>
            <div className="feature-tag">
              <span>OpenAPI / Swagger Docs</span>
            </div>
          </div>
        </div>
      </section>

      {/* Real-World Campus Deployment Showcase Section */}
      <section className="landing-section landing-section-showcase" style={{ paddingTop: '20px' }}>
        <div className="section-header">
          <span className="section-badge section-eyebrow">
            <GraduationCap size={13} />
            <span>Turnkey Deployments</span>
          </span>
          <h2 className="section-title">Designed for Real Students, Classrooms &amp; High-Flow Turnstiles</h2>
          <p className="section-description">
            Seamless real-time facial check-ins that work flawlessly in sunny libraries, busy turnstiles, and active auditoriums.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginTop: '30px' }}>
          {/* Card 1: Student Girl Face Recognition */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.06)' }}>
            <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
              <img src={studentGirlScan} alt="Student Library Scan" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', top: '20%', left: '32%', width: '36%', height: '56%', border: '2px solid #00d4ff', borderRadius: '6px', boxShadow: '0 0 12px rgba(0,212,255,0.5)' }}>
                <span style={{ position: 'absolute', top: '-10px', left: '6px', background: '#0284c7', color: '#fff', fontSize: '9px', fontWeight: '700', padding: '1px 6px', borderRadius: '3px' }}>SCAN: 98.7%</span>
              </div>
            </div>
            <div style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '6px' }}>Library Study Desk Verification</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Students check in naturally while studying. High-accuracy 68-landmark depth detection verifies identity in under 0.7ms with zero pose constraints.
              </p>
            </div>
          </div>

          {/* Card 2: Student Boy Engineering Lab */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.06)' }}>
            <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
              <img src={studentBoyScan} alt="Engineering Student Scan" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', top: '22%', left: '35%', width: '30%', height: '52%', border: '2px solid #00d4ff', borderRadius: '6px', boxShadow: '0 0 12px rgba(0,212,255,0.5)' }}>
                <span style={{ position: 'absolute', top: '-10px', left: '6px', background: '#0284c7', color: '#fff', fontSize: '9px', fontWeight: '700', padding: '1px 6px', borderRadius: '3px' }}>VERIFIED</span>
              </div>
            </div>
            <div style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '6px' }}>Lecture Hall &amp; Lab Roll-Call</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Eliminates proxy attendance and paper sign-in sheets. Attendance syncs directly to institutional course logs and ERP databases.
              </p>
            </div>
          </div>

          {/* Card 3: Campus Turnstile Flow */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: '0 10px 25px rgba(0,0,0,0.06)' }}>
            <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
              <img src={collegeCampusScan} alt="Campus Turnstile Flow" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', bottom: '12px', left: '12px', background: 'rgba(2, 132, 199, 0.9)', color: '#fff', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '700', backdropFilter: 'blur(6px)' }}>
                ⚡ 60+ Students / Min Turnstile Rate
              </div>
            </div>
            <div style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '17px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '6px' }}>Campus Main Gate &amp; Turnstiles</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Connects directly to commodity IP cameras or physical turnstile relays over WebSockets, enabling non-stop walkthrough gate authentication.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Architecture & Vector Pipeline Explorer */}
      <section 
        id="architecture" 
        ref={archRef}
        className={`landing-section landing-section-architecture reveal-init ${archVisible ? 'reveal-active' : ''}`}
        style={{ paddingTop: '40px' }}
      >
        <div className="section-header">
          <span className="section-badge section-eyebrow">
            <Cpu size={13} />
            <span>Deep Dive Architecture</span>
          </span>
          <h2 className="section-title">The Sub-Millisecond Biometric Pipeline</h2>
          <p className="section-description">
            Click through each pipeline node to inspect real implementation code and architecture specifications.
          </p>
        </div>

        <div className="pipeline-container">
          <div className="pipeline-steps-row">
            {pipelineSteps.map((step, idx) => (
              <div
                key={idx}
                className={`pipeline-step-node ${activePipelineStep === idx ? 'selected' : ''}`}
                onClick={() => setActivePipelineStep(idx)}
              >
                <div className="pipeline-step-number">Step {step.num}</div>
                <div className="pipeline-step-title">{step.title}</div>
                <div className="pipeline-step-spec">{step.spec}</div>
              </div>
            ))}
          </div>

          <div className="pipeline-detail-card">
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px' }}>
                <Layers size={14} />
                <span>Node {pipelineSteps[activePipelineStep].num} Technical Specification</span>
              </div>
              <h3 className="pipeline-detail-title">
                {pipelineSteps[activePipelineStep].title} ({pipelineSteps[activePipelineStep].spec})
              </h3>
              <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
                {pipelineSteps[activePipelineStep].desc}
              </p>
            </div>

            <div className="pipeline-detail-code">
              <pre><code>{pipelineSteps[activePipelineStep].code}</code></pre>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Interactive ROI Calculator */}
      <section 
        id="roi" 
        ref={roiRef}
        className={`landing-section landing-section-roi reveal-init ${roiVisible ? 'reveal-active' : ''}`}
        style={{ paddingTop: '40px' }}
      >
        <div className="section-header">
          <span className="section-badge section-eyebrow">
            <BarChart3 size={13} />
            <span>Quantifiable Value</span>
          </span>
          <h2 className="section-title">Campus ROI &amp; Productivity Calculator</h2>
          <p className="section-description">
            Calculate the exact hours, faculty payroll, and proxy attendance errors eliminated every semester.
          </p>
        </div>

        <div className="roi-card">
          <div className="roi-controls">
            <h3>Configure Campus Parameters</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              Adjust enrollment count and daily class sessions to estimate monthly institutional savings.
            </p>

            <div className="slider-group">
              <div className="slider-label-row">
                <span>Active Student Body Size:</span>
                <span>{studentCount.toLocaleString()} Students</span>
              </div>
              <input
                type="range"
                min="100"
                max="10000"
                step="100"
                className="roi-range-input"
                value={studentCount}
                onChange={(e) => setStudentCount(parseInt(e.target.value))}
              />
            </div>

            <div className="slider-group">
              <div className="slider-label-row">
                <span>Lectures / Shift Check-Ins Per Day:</span>
                <span>{sessionsPerDay} Sessions</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                className="roi-range-input"
                value={sessionsPerDay}
                onChange={(e) => setSessionsPerDay(parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="roi-results-grid">
            <div className="roi-metric-box">
              <div className="roi-metric-number cyan">{hoursReclaimedPerMonth}h</div>
              <div className="roi-metric-label">Faculty Hours Reclaimed / Mo</div>
            </div>

            <div className="roi-metric-box">
              <div className="roi-metric-number emerald">${estimatedAnnualSavings.toLocaleString()}</div>
              <div className="roi-metric-label">Est. Annual Productivity Value</div>
            </div>

            <div className="roi-metric-box">
              <div className="roi-metric-number">0.0%</div>
              <div className="roi-metric-label">Proxy Attendance Residual Risk</div>
            </div>

            <div className="roi-metric-box">
              <div className="roi-metric-number cyan">100%</div>
              <div className="roi-metric-label">Audit Record Cryptographic Proof</div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Transparent Pricing */}
      <section 
        id="pricing" 
        ref={pricingRef}
        className={`landing-section landing-section-pricing reveal-init ${pricingVisible ? 'reveal-active' : ''}`}
        style={{ paddingTop: '40px' }}
      >
        <div className="section-header">
          <span className="section-badge section-eyebrow">
            <Zap size={13} />
            <span>Flexible Plans</span>
          </span>
          <h2 className="section-title">Predictable Pricing for Institutions of Every Scale</h2>
          <p className="section-description">
            Start free for computer science labs or deploy campus-wide with dedicated pgvector clusters.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="pricing-billing-toggle">
          <button
            className={`toggle-btn ${billingCycle === 'monthly' ? 'active' : ''}`}
            onClick={() => setBillingCycle('monthly')}
          >
            Monthly Billing
          </button>
          <button
            className={`toggle-btn ${billingCycle === 'annual' ? 'active' : ''}`}
            onClick={() => setBillingCycle('annual')}
          >
            Annual Billing <span style={{ color: 'var(--accent-cyan)', fontSize: '11px', fontWeight: '700' }}>(Save 20%)</span>
          </button>
        </div>

        <div className="pricing-grid">
          {/* Tier 1: Free Starter */}
          <div className="pricing-card">
            <div className="plan-name">Campus Starter</div>
            <div className="plan-description">Ideal for department labs, pilot testing, and senior capstone projects.</div>
            <div className="plan-price">
              <span className="amount">$0</span>
              <span className="period">/ month free</span>
            </div>
            <ul className="plan-features-list">
              <li className="plan-feature-item">
                <Check size={16} />
                <span>Up to 100 Enrolled Students</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>1 Live Edge Camera Kiosk</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>512-D pgvector Cosine Search</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>CSV Attendance Ledger Export</span>
              </li>
            </ul>
            <button className="btn-landing-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={onLaunchApp}>
              Launch Free Demo
            </button>
          </div>

          {/* Tier 2: University Pro */}
          <div className="pricing-card popular">
            <div className="popular-badge">Most Popular</div>
            <div className="plan-name">University Pro</div>
            <div className="plan-description">For faculties and autonomous colleges demanding turnkey attendance.</div>
            <div className="plan-price">
              <span className="amount">{billingCycle === 'annual' ? '$39' : '$49'}</span>
              <span className="period">/ month billed {billingCycle}</span>
            </div>
            <ul className="plan-features-list">
              <li className="plan-feature-item">
                <Check size={16} />
                <span>Up to 2,500 Enrolled Students</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>Unlimited Edge Camera Kiosks</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>STOMP Real-Time WebSockets</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>Strict Anti-Spoofing Liveness AI</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>Student Self-Service Portal</span>
              </li>
            </ul>
            <button className="btn-landing-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={onOpenRegisterCollege}>
              Register Institution
            </button>
          </div>

          {/* Tier 3: Enterprise */}
          <div className="pricing-card">
            <div className="plan-name">Enterprise Campus</div>
            <div className="plan-description">For state universities, multi-campus tech parks, and hospital chains.</div>
            <div className="plan-price">
              <span className="amount">{billingCycle === 'annual' ? '$159' : '$199'}</span>
              <span className="period">/ month</span>
            </div>
            <ul className="plan-features-list">
              <li className="plan-feature-item">
                <Check size={16} />
                <span>Unlimited Students &amp; Employees</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>Dedicated pgvector Instance with RLS</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>Custom ERP &amp; Turnstile Integration</span>
              </li>
              <li className="plan-feature-item">
                <Check size={16} />
                <span>99.99% SLA &amp; 24/7 Dedicated Engineer</span>
              </li>
            </ul>
            <button className="btn-landing-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={onOpenRegisterCollege}>
              Contact Enterprise
            </button>
          </div>
        </div>
      </section>

      {/* Section 5: FAQ Accordion */}
      <section 
        id="faq" 
        ref={faqRef}
        className={`landing-section landing-section-faq reveal-init ${faqVisible ? 'reveal-active' : ''}`}
        style={{ paddingTop: '20px' }}
      >
        <div className="section-header">
          <span className="section-badge section-eyebrow">
            <HelpCircle size={13} />
            <span>Answers</span>
          </span>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-description">Everything you need to know about architecture, biometric privacy, and integration.</p>
        </div>

        <div className="faq-container">
          {faqList.map((item, idx) => (
            <div
              key={idx}
              className={`faq-card-item ${openFaq === idx ? 'open' : ''}`}
            >
              <button
                type="button"
                className="faq-card-question"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              >
                <span>{item.q}</span>
                <ChevronDown
                  size={18}
                  className={`faq-chevron ${openFaq === idx ? 'rotated' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <div className="faq-card-answer">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* High-Impact CTA Banner */}
      <section className="landing-section cta-section">
        <div className="cta-banner-wrapper">
          <h2 className="cta-banner-title">
            Ready to Modernize Your Campus Biometrics?
          </h2>
          <p className="cta-banner-desc">
            Experience sub-millisecond AI facial recognition today. Launch our live interactive kiosk or provision a
            free tenant for your institution.
          </p>
          <div className="cta-banner-buttons">
            <button className="btn-landing-primary" style={{ padding: '14px 28px', fontSize: '15px' }} onClick={onLaunchApp}>
              <Play size={16} style={{ fill: '#070b14' }} />
              <span>Launch Live Workspace Now</span>
            </button>
            <button className="btn-landing-secondary" style={{ padding: '14px 24px', fontSize: '15px' }} onClick={onOpenRegisterCollege}>
              <Building2 size={16} />
              <span>Register College / Campus</span>
            </button>
          </div>
        </div>
      </section>

      {/* Enterprise Footer */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="landing-logo">
              <div className="landing-logo-icon">
                <ScanFace size={20} />
              </div>
              <div className="landing-logo-text">
                AetherFace<span>.ai</span>
              </div>
            </div>
            <p>
              Next-generation biometric identity &amp; attendance infrastructure powered by ArcFace 512-D neural
              embeddings and PostgreSQL pgvector HNSW indexing.
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '16px', padding: '6px 12px', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', fontSize: '12px', fontWeight: '600' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981' }} />
              <span>All Systems Operational (99.98% Uptime)</span>
            </div>
          </div>

          <div className="footer-col">
            <h5>Product</h5>
            <ul>
              <li><button onClick={onLaunchApp}>Live AI Camera Kiosk</button></li>
              <li><button onClick={onOpenStudentPortal}>Student Attendance Desk</button></li>
              <li><button onClick={onOpenRegisterCollege}>College Onboarding Wizard</button></li>
              <li><a href="#roi">ROI Calculator</a></li>
              <li><a href="#pricing">Pricing Plans</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Architecture</h5>
            <ul>
              <li><a href="#architecture">pgvector HNSW Graph</a></li>
              <li><a href="#architecture">ArcFace 512-D Deep Metric</a></li>
              <li><a href="#architecture">AES-256 Vault Encryption</a></li>
              <li><a href="#architecture">STOMP WebSocket Engine</a></li>
              <li><a href="#architecture">Liveness Anti-Spoofing</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Portals</h5>
            <ul>
              <li><button onClick={onOpenPortalSelector}>Platform Portal Switcher</button></li>
              <li><button onClick={onLaunchApp}>Campus Administrator</button></li>
              <li><button onClick={onOpenStudentPortal}>Candidate Self-Enrollment</button></li>
              <li><button onClick={() => onOpenAuth('login')}>Operator Credentials</button></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>&copy; 2026 AetherFace Technologies. All rights reserved. Architected with Spring Boot 3.3, React 19, and pgvector.</div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Security Compliance</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
