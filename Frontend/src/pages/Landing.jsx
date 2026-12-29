import React from "react";
import "./Landing.css";
import { Layers, Sparkles, Search, Share2 } from "lucide-react";

const features = [
  {
    id: "ai",
    tag: "AI CLASSIFICATION",
    title: "Review AI suggestions",
    description:
      "Get category suggestions for new files. Accept or dismiss each suggestion before anything changes.",
    badgeClass: "feature-icon-green",
    tagClass: "feature-tag-green",
    symbol: <Sparkles size={18} strokeWidth={1.8} />,
  },
  {
    id: "search",
    tag: "SMART SEARCH",
    title: "Find the file you need",
    description:
      "Search by name, tag, category, or file content, even when you don't remember the filename.",
    badgeClass: "feature-icon-blue",
    tagClass: "feature-tag-blue",
    symbol: <Search size={18} strokeWidth={1.8} />,
  },
  {
    id: "sharing",
    tag: "SHARING & PERMISSIONS",
    title: "Share with the right people",
    description:
      "Invite collaborators or copy a link, then choose who can view or edit a file.",
    badgeClass: "feature-icon-purple",
    tagClass: "feature-tag-purple",
    symbol: <Share2 size={18} strokeWidth={1.8} />,
  },
];

const steps = [
  {
    number: "01",
    title: "Upload your files",
    description: "Add documents, images, videos, and other files to your workspace.",
  },
  {
    number: "02",
    title: "Review suggested categories",
    description: "Accept or dismiss AI suggestions, then add tags or move files as needed.",
  },
  {
    number: "03",
    title: "Find and share",
    description: "Search for a file, then share a link or invite collaborators.",
  },
];

const faqs = [
  {
    question: "Will AI move my files automatically?",
    answer: "No. It suggests categories, and you decide which suggestions to accept.",
  },
  {
    question: "Can I find a file without knowing its name?",
    answer: "Yes. You can also search by file content, category, tag, or extension.",
  },
  {
    question: "Can I change access after sharing a file?",
    answer: "Yes. You can update a collaborator's permissions or remove their access.",
  },
];

const previewFiles = [
  { type: "PDF", name: "Q3 product roadmap.pdf", folder: "Product", category: "Documents", typeClass: "preview-type-pdf" },
  { type: "PNG", name: "Brand exploration.png", folder: "Design assets", category: "Images", typeClass: "preview-type-png" },
  { type: "XLS", name: "December budget.xlsx", folder: "Finance", category: "Documents", typeClass: "preview-type-xls" },
];

function Landing({ onNavigate }) {
  return (
    <div className="landing-page">
      <header className="landing-navbar">
        <div className="landing-container landing-nav-inner">
          <div className="landing-brand">
            <div className="landing-logo-box">
              <Layers size={20} strokeWidth={2} />
            </div>
            <span className="landing-brand-name">Smart File Organizer</span>
          </div>

          <nav className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="landing-link-btn"
              onClick={() => onNavigate && onNavigate("login")}
            >
              Sign in
            </button>
            <button
              type="button"
              className="landing-primary-btn"
              onClick={() => onNavigate && onNavigate("register")}
            >
              Create account
            </button>
          </div>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy">
            <span className="landing-pill">
              <Sparkles size={13} strokeWidth={2} /> AI-ASSISTED FILE ORGANIZATION
            </span>
            <h1 className="landing-hero-title">
              Less sorting.
              <br />
              <span>More finding.</span>
            </h1>
            <p className="landing-hero-text">
              Upload, classify, and share files in one workspace. Find what you need by
              searching file names, tags, or the content inside.
            </p>
            <div className="landing-hero-actions">
              <button
                type="button"
                className="landing-primary-btn"
                onClick={() => onNavigate && onNavigate("register")}
              >
                Create account
              </button>
              <button
                type="button"
                className="landing-secondary-btn"
                onClick={() => onNavigate && onNavigate("dashboard")}
              >
                Explore the workspace
              </button>
            </div>
          </div>

          <div className="landing-preview-shell">
            <div className="landing-preview-header">
              <span>WORKSPACE PREVIEW</span>
              <span className="landing-preview-badge">STUDIO WORKSPACE</span>
            </div>

            <div className="landing-preview-card">
              <div className="landing-preview-top">
                <div>
                  <div className="landing-preview-path">STUDIO / ALL FILES</div>
                  <div className="landing-preview-title">My files</div>
                </div>
                <span className="landing-preview-count">3 files</span>
              </div>

              <div className="landing-preview-search">
                Search files, tags, or content
              </div>

              <div className="landing-preview-list">
                {previewFiles.map((file) => (
                  <div key={file.name} className="landing-preview-row">
                    <div className="landing-preview-file-info">
                      <span className={`landing-preview-type ${file.typeClass}`}>
                        {file.type}
                      </span>
                      <div>
                        <div className="landing-preview-filename">{file.name}</div>
                        <div className="landing-preview-folder">{file.folder}</div>
                      </div>
                    </div>
                    <span className="landing-preview-category">{file.category}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="landing-preview-ai-bar">
              <div className="landing-preview-ai-left">
                <span className="landing-preview-ai-icon">
                  <Sparkles size={16} strokeWidth={2} />
                </span>
                <div>
                  <div className="landing-preview-ai-title">AI classification</div>
                  <div className="landing-preview-ai-sub">Suggested category: Documents</div>
                </div>
              </div>
              <button type="button" className="landing-preview-ai-btn">
                Review suggestion
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="landing-section landing-section-white">
        <div className="landing-container">
          <div className="landing-section-header">
            <div className="landing-eyebrow">FEATURES</div>
            <h2 className="landing-section-title">Everything in its place</h2>
            <p className="landing-section-subtitle">
              Sort incoming files, find what you need, and share it with the right people.
            </p>
          </div>

          <div className="landing-features-grid">
            {features.map((item) => (
              <div key={item.id} className="landing-feature-card">
                <div className={`landing-feature-icon ${item.badgeClass}`}>
                  {item.symbol}
                </div>
                <div className={`landing-feature-tag ${item.tagClass}`}>
                  {item.tag}
                </div>
                <h3 className="landing-feature-title">{item.title}</h3>
                <p className="landing-feature-desc">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="landing-section landing-section-tint">
        <div className="landing-container landing-split-grid">
          <div>
            <div className="landing-eyebrow">HOW IT WORKS</div>
            <h2 className="landing-section-title">From upload to organized</h2>
            <p className="landing-section-subtitle left">
              Start with the files you already have. You decide how to organize them and
              who can access them.
            </p>
          </div>

          <div className="landing-steps-list">
            {steps.map((step) => (
              <div key={step.number} className="landing-step-card">
                <div className="landing-step-number">{step.number}</div>
                <div>
                  <h3 className="landing-step-title">{step.title}</h3>
                  <p className="landing-step-desc">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="landing-section landing-section-white">
        <div className="landing-container landing-split-grid">
          <div>
            <div className="landing-eyebrow">FAQ</div>
            <h2 className="landing-section-title">A few things to know</h2>
          </div>

          <div className="landing-faq-list">
            {faqs.map((item) => (
              <div key={item.question} className="landing-faq-item">
                <h3 className="landing-faq-question">{item.question}</h3>
                <p className="landing-faq-answer">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-cta-section">
        <div className="landing-container">
          <div className="landing-cta-banner">
            <div>
              <div className="landing-cta-eyebrow">GET STARTED</div>
              <h2 className="landing-cta-title">Ready to organize your files?</h2>
              <p className="landing-cta-text">
                Create a workspace to organize, find, and share your files.
              </p>
            </div>
            <button
              type="button"
              className="landing-cta-btn"
              onClick={() => onNavigate && onNavigate("register")}
            >
              Create account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Landing;