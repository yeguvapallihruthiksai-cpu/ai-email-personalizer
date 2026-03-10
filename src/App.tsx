import { useState, useCallback } from 'react';
import './App.css';

const API_BASE = '/api';

type Variants = {
  aggressive: string;
  friendly: string;
  curiosity: string;
};

type HistoryEntry = {
  id: number;
  prospectName: string;
  companyName: string;
  variants: Variants;
};

const VARIANT_LABELS: Record<keyof Variants, string> = {
  aggressive: 'Aggressive / Direct',
  friendly: 'Friendly / Conversational',
  curiosity: 'Curiosity-driven',
};

const HISTORY_SIZE = 5;

function App() {
  const [prospectName, setProspectName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [industry, setIndustry] = useState('');
  const [painPoints, setPainPoints] = useState('');
  const [variants, setVariants] = useState<Variants | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyId, setHistoryId] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = useCallback(async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setError('Copy failed');
    }
  }, []);

  const generate = useCallback(async () => {
    setError(null);
    setVariants(null);
    if (!prospectName.trim() || !companyName.trim()) {
      setError('Prospect Name and Company Name are required.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prospectName: prospectName.trim(),
          companyName: companyName.trim(),
          jobTitle: jobTitle.trim(),
          industry: industry.trim(),
          painPoints: painPoints.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || data.error || 'Failed to generate emails');
        return;
      }
      const next: Variants = data.variants ?? {
        aggressive: '',
        friendly: '',
        curiosity: '',
      };
      setVariants(next);
      setHistory((prev) => {
        const entry: HistoryEntry = {
          id: historyId,
          prospectName: prospectName.trim(),
          companyName: companyName.trim(),
          variants: next,
        };
        setHistoryId((id) => id + 1);
        return [entry, ...prev].slice(0, HISTORY_SIZE);
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error');
    } finally {
      setLoading(false);
    }
  }, [
    prospectName,
    companyName,
    jobTitle,
    industry,
    painPoints,
    historyId,
  ]);

  return (
    <div className="app">
      <header className="header">
        <h1>AI Cold Outreach Email Engine</h1>
        <p>Generate three variants at once—direct, friendly, and curiosity-driven.</p>
      </header>

      <section className="form-section">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="prospectName">Prospect Name</label>
            <input
              id="prospectName"
              type="text"
              placeholder="e.g. Jordan Smith"
              value={prospectName}
              onChange={(e) => setProspectName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="companyName">Company Name</label>
            <input
              id="companyName"
              type="text"
              placeholder="e.g. Acme Inc."
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="jobTitle">Job Title</label>
            <input
              id="jobTitle"
              type="text"
              placeholder="e.g. Head of Sales"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="industry">Industry</label>
            <input
              id="industry"
              type="text"
              placeholder="e.g. SaaS"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>
          <div className="form-group full">
            <label htmlFor="painPoints">Pain Points / Notes</label>
            <textarea
              id="painPoints"
              placeholder="Any specific challenges, goals, or context..."
              value={painPoints}
              onChange={(e) => setPainPoints(e.target.value)}
            />
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={generate}
          disabled={loading}
        >
          {loading ? 'Generating…' : 'Generate Emails'}
        </button>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <section className="variants-section">
        <h2>Email variants</h2>
        <div className="variants-grid">
          {(['aggressive', 'friendly', 'curiosity'] as const).map((key) => (
            <div key={key} className="variant-card">
              <div className="variant-card-header">
                <span className="variant-label">{VARIANT_LABELS[key]}</span>
                {variants?.[key] && (
                  <button
                    type="button"
                    className={`btn btn-copy ${copiedKey === key ? 'copied' : ''}`}
                    onClick={() => copyToClipboard(variants[key], key)}
                  >
                    {copiedKey === key ? 'Copied' : 'Copy'}
                  </button>
                )}
              </div>
              <div
                className={`variant-body ${variants?.[key] ? '' : 'placeholder'}`}
              >
                {variants?.[key] ? (
                  <pre>{variants[key]}</pre>
                ) : (
                  <span>Generate to see this variant.</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="history-section">
        <h2>Generation history (last 5)</h2>
        <div className="history-list">
          {history.length === 0 ? (
            <p className="empty-state">No generations yet.</p>
          ) : (
            history.map((entry) => (
              <div key={entry.id} className="history-item">
                <strong>{entry.prospectName}</strong>
                at {entry.companyName}
                {' — '}
                <span className="variant-label">
                  Aggressive / Friendly / Curiosity
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default App;
