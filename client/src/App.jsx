import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clipboard,
  ExternalLink,
  Github,
  Loader2,
  Sparkles,
  Star,
  Wand2
} from 'lucide-react';

const examples = ['demo/repopolish', 'facebook/react', 'vercel/next.js', 'openai/openai-node'];

export default function App() {
  const [target, setTarget] = useState('demo/repopolish');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function analyze(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target })
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Analysis failed.');
      }

      setResult(payload);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  const analysis = result?.analysis;
  const generatedBy = analysis?.generatedBy === 'openai' ? 'OpenAI analysis' : 'Local demo analysis';

  return (
    <main className="app-shell">
      <section className="hero-band">
        <div className="hero-copy">
          <div className="brand-row">
            <span className="brand-mark"><Wand2 size={22} /></span>
            <span>RepoPolish AI</span>
          </div>
          <h1>Turn GitHub projects into portfolio-ready stories.</h1>
          <p>
            Analyze a profile or repository, then generate README advice, recruiter-facing strengths,
            and polished project cards in one pass.
          </p>
        </div>

        <form className="analyze-panel" onSubmit={analyze}>
          <label htmlFor="target">GitHub target</label>
          <div className="input-row">
            <Github size={20} />
            <input
              id="target"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              placeholder="username, owner/repo, or GitHub URL"
            />
            <button disabled={loading || !target.trim()} type="submit">
              {loading ? <Loader2 className="spin" size={18} /> : <ArrowRight size={18} />}
              Analyze
            </button>
          </div>
          <div className="example-row">
            {examples.map((example) => (
              <button key={example} type="button" onClick={() => setTarget(example)}>
                {example}
              </button>
            ))}
          </div>
          {error && (
            <div className="error-message">
              <AlertCircle size={18} />
              {error}
            </div>
          )}
        </form>
      </section>

      {analysis ? (
        <Dashboard result={result} generatedBy={generatedBy} />
      ) : (
        <EmptyState />
      )}
    </main>
  );
}

function Dashboard({ result, generatedBy }) {
  const { target, analysis } = result;
  const stack = analysis.techStack || [];

  return (
    <section className="dashboard">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{generatedBy}</p>
          <h2>{analysis.headline}</h2>
        </div>
        <a href={target.url} target="_blank" rel="noreferrer" className="source-link">
          View source <ExternalLink size={16} />
        </a>
      </div>

      <div className="summary-grid">
        <InfoPanel title="Profile Narrative" icon={<Sparkles size={20} />}>
          <p>{analysis.summary}</p>
          <div className="tag-row">
            {stack.map((item) => <span key={item}>{item}</span>)}
          </div>
        </InfoPanel>

        <SignalList title="Strengths" items={analysis.strengths} positive />
        <SignalList title="Risks" items={analysis.risks} />
      </div>

      <div className="content-grid">
        <ReadmeSuggestions suggestions={analysis.readmeSuggestions || []} />
        <PortfolioCards projects={analysis.portfolioProjects || []} />
      </div>

      <ProfileReadme markdown={analysis.profileReadme} />

      <div className="next-actions">
        <h3>Next Actions</h3>
        <div className="action-list">
          {(analysis.nextActions || []).map((item) => (
            <div key={item} className="action-item">
              <CheckCircle2 size={18} />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EmptyState() {
  return (
    <section className="empty-state">
      <div>
        <Star size={26} />
        <h2>A GitHub showcase assistant, not another blank chatbot.</h2>
        <p>
          The first result becomes a complete product demo: API integration, AI-ready backend,
          fallback analysis, and a UI that can go straight into a GitHub portfolio.
        </p>
      </div>
    </section>
  );
}

function InfoPanel({ title, icon, children }) {
  return (
    <article className="panel">
      <div className="panel-title">
        {icon}
        <h3>{title}</h3>
      </div>
      {children}
    </article>
  );
}

function SignalList({ title, items, positive = false }) {
  return (
    <article className="panel">
      <div className="panel-title">
        {positive ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
        <h3>{title}</h3>
      </div>
      <ul className="signal-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

function ReadmeSuggestions({ suggestions }) {
  return (
    <section className="wide-panel">
      <h3>README Polish Plan</h3>
      <div className="suggestion-stack">
        {suggestions.map((suggestion) => (
          <article key={suggestion.repo} className="suggestion-card">
            <div>
              <h4>{suggestion.repo}</h4>
              <p>{suggestion.currentSignal}</p>
            </div>
            <ul>
              {suggestion.suggestions.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function PortfolioCards({ projects }) {
  return (
    <section className="wide-panel">
      <h3>Portfolio Cards</h3>
      <div className="portfolio-stack">
        {projects.map((project) => (
          <article key={project.repo} className="project-card">
            <div>
              <h4>{project.name}</h4>
              <p>{project.description}</p>
            </div>
            <p className="highlight">{project.highlight}</p>
            <div className="card-footer">
              <div className="tag-row">
                {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
              <a href={project.url} target="_blank" rel="noreferrer" aria-label={`${project.name} repository`}>
                <ExternalLink size={17} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProfileReadme({ markdown }) {
  const lineCount = useMemo(() => markdown.split('\n').length, [markdown]);

  async function copyMarkdown() {
    await navigator.clipboard.writeText(markdown);
  }

  return (
    <section className="readme-output">
      <div className="readme-header">
        <div>
          <p className="eyebrow">{lineCount} lines</p>
          <h3>Generated Profile README</h3>
        </div>
        <button type="button" onClick={copyMarkdown}>
          <Clipboard size={17} />
          Copy
        </button>
      </div>
      <pre>{markdown}</pre>
    </section>
  );
}
