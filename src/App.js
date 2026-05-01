import React, { useState } from "react";
import "./App.css";

function App() {
  const [inputText, setInputText] = useState("");
  const [srcLang, setSrcLang] = useState("english");
  const [tgtLang, setTgtLang] = useState("english");
  const [loading, setLoading] = useState(false);

  const [mbartSourceSummary, setMbartSourceSummary] = useState("");
  const [mbartTranslatedSummary, setMbartTranslatedSummary] = useState("");
  const [mt5SourceSummary, setMt5SourceSummary] = useState("");
  const [mt5TranslatedSummary, setMt5TranslatedSummary] = useState("");
  const [error, setError] = useState("");

  const handleCompare = async () => {
    if (!inputText.trim()) return;

    setLoading(true);
    setError("");
    setMbartSourceSummary("");
    setMbartTranslatedSummary("");
    setMt5SourceSummary("");
    setMt5TranslatedSummary("");

    try {
      const requestBody = JSON.stringify({
        text: inputText,
        src_lang: srcLang,
        tgt_lang: tgtLang,
      });

      const [mbartResponse, mt5Response] = await Promise.all([
        fetch("http://127.0.0.1:8000/summarize-translate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: requestBody,
        }),
        fetch("http://127.0.0.1:8001/summarize-translate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: requestBody,
        }),
      ]);

      if (!mbartResponse.ok) {
        throw new Error(
          `mBART request failed with status ${mbartResponse.status}`,
        );
      }

      if (!mt5Response.ok) {
        throw new Error(`mT5 request failed with status ${mt5Response.status}`);
      }

      const mbartData = await mbartResponse.json();
      const mt5Data = await mt5Response.json();

      setMbartSourceSummary(
        mbartData?.source_summary || "No mBART source summary returned.",
      );
      setMbartTranslatedSummary(
        mbartData?.translated_summary ||
          "No mBART translated summary returned.",
      );

      setMt5SourceSummary(
        mt5Data?.source_summary || "No mT5 source summary returned.",
      );
      setMt5TranslatedSummary(
        mt5Data?.translated_summary || "No mT5 translated summary returned.",
      );
    } catch (err) {
      console.error(err);
      setError(
        "Could not connect to one or both backend endpoints. Make sure FastAPI is running on port 8000.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <header className="hero">
          <p className="badge">Applied AI Project Demo</p>
          <h1>Multilingual News Summarization Model Comparison</h1>
          <p className="subtitle">
            Compare <strong>mBART</strong> and <strong>mT5</strong> side by side
            for summarization and translated-summary generation.
          </p>
        </header>

        <section className="card">
          <label className="section-label">Article Input</label>
          <textarea
            className="textarea"
            placeholder="Paste article text here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />

          <div className="controls">
            <div className="field">
              <label htmlFor="srcLang">Source Language</label>
              <select
                id="srcLang"
                className="select"
                value={srcLang}
                onChange={(e) => setSrcLang(e.target.value)}
              >
                <option value="english">English</option>
                <option value="spanish">Spanish</option>
                <option value="french">French</option>
                <option value="russian">Russian</option>
                <option value="portuguese">Portuguese</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="tgtLang">Target Language</label>
              <select
                id="tgtLang"
                className="select"
                value={tgtLang}
                onChange={(e) => setTgtLang(e.target.value)}
              >
                <option value="english">English</option>
                <option value="spanish">Spanish</option>
                <option value="french">French</option>
                <option value="russian">Russian</option>
                <option value="portuguese">Portuguese</option>
              </select>
            </div>
          </div>

          <button className="button" onClick={handleCompare} disabled={loading}>
            {loading ? "Comparing models..." : "Compare Models"}
          </button>

          {error && <div className="error-box">{error}</div>}
        </section>

        <section className="comparison-grid">
          <div className="model-card">
            <div className="model-header">
              <h2>mBART</h2>
              <span className="chip">Seq2Seq + language tokens</span>
            </div>

            <div className="output-section">
              <h3>Summary ({srcLang})</h3>
              <div className="result-box">
                {mbartSourceSummary ||
                  "mBART source-language summary will appear here."}
              </div>
            </div>

            <div className="output-section">
              <h3>Translated Summary ({tgtLang})</h3>
              <div className="result-box">
                {mbartTranslatedSummary ||
                  "mBART translated summary will appear here."}
              </div>
            </div>
          </div>

          <div className="model-card">
            <div className="model-header">
              <h2>mT5</h2>
              <span className="chip">Text-to-text transformer</span>
            </div>

            <div className="output-section">
              <h3>Summary ({srcLang})</h3>
              <div className="result-box">
                {mt5SourceSummary ||
                  "mT5 source-language summary will appear here."}
              </div>
            </div>

            <div className="output-section">
              <h3>Translated Summary ({tgtLang})</h3>
              <div className="result-box">
                {mt5TranslatedSummary ||
                  "mT5 translated summary will appear here."}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
