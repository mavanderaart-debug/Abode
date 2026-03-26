"use client";
import { useState, useCallback, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { supabase } from "@/lib/supabase";

type WorkType = "remote" | "hybrid" | "onsite";
type Step = "form" | "submitting" | "success" | "error";

export default function Home() {
  const [step, setStep] = useState<Step>("form");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const [form, setForm] = useState({
    email: "",
    linkedin_url: "",
    desired_role: "",
    location: "",
    work_type: "hybrid" as WorkType,
    salary_min: "",
    salary_max: "",
    currency: "EUR",
  });

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setCvFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep("submitting");
    setErrorMsg("");

    try {
      let cvPath: string | null = null;

      if (cvFile) {
        const ext = cvFile.name.split(".").pop();
        const fileName = `cv_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("cvs")
          .upload(fileName, cvFile, { contentType: "application/pdf", upsert: false });
        if (uploadError) throw new Error(`CV upload failed: ${uploadError.message}`);
        cvPath = fileName;
      }

      const { error: dbError } = await supabase.from("job_seekers").insert([{
        email: form.email,
        linkedin_url: form.linkedin_url || null,
        desired_role: form.desired_role,
        location: form.location,
        work_type: form.work_type,
        salary_min: form.salary_min ? parseInt(form.salary_min) : null,
        salary_max: form.salary_max ? parseInt(form.salary_max) : null,
        currency: form.currency,
        cv_file_path: cvPath,
        status: "pending",
      }]);

      if (dbError) throw new Error(`Submission failed: ${dbError.message}`);
      setStep("success");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setStep("error");
    }
  };

  return (
    <main style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Background mesh */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: "-20%", left: "-10%", width: "60vw", height: "60vw",
          borderRadius: "50%", background: "radial-gradient(circle, rgba(200,169,110,0.06) 0%, transparent 70%)",
        }} />
        <div style={{
          position: "absolute", bottom: "-10%", right: "-5%", width: "50vw", height: "50vw",
          borderRadius: "50%", background: "radial-gradient(circle, rgba(78,203,141,0.04) 0%, transparent 70%)",
        }} />
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.15 }}>
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Nav */}
        <nav style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "24px 48px", borderBottom: "1px solid var(--border)",
          backdropFilter: "blur(12px)", background: "rgba(10,10,15,0.7)",
          position: "sticky", top: 0, zIndex: 10,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "linear-gradient(135deg, var(--accent), var(--green))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16,
            }}>🏠</div>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.02em" }}>
              abode
            </span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Chip>Early Access</Chip>
          </div>
        </nav>

        {/* Hero */}
        <section style={{ textAlign: "center", padding: "80px 24px 60px", maxWidth: 760, margin: "0 auto" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(200,169,110,0.1)", border: "1px solid rgba(200,169,110,0.25)",
            borderRadius: 100, padding: "6px 16px", marginBottom: 32,
            fontSize: 13, color: "var(--accent)", fontWeight: 500,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--green)", display: "inline-block", boxShadow: "0 0 8px var(--green)" }} />
            Now accepting early access applications
          </div>

          <h1 style={{
            fontFamily: "var(--font-display)", fontSize: "clamp(40px, 6vw, 72px)",
            fontWeight: 900, lineHeight: 1.05, letterSpacing: "-0.03em",
            color: "var(--text)", marginBottom: 24,
          }}>
            Your next job,<br />
            <em style={{ color: "var(--accent)", fontStyle: "italic" }}>already waiting.</em>
          </h1>

          <p style={{ fontSize: "clamp(16px, 2vw, 20px)", color: "var(--text-muted)", maxWidth: 540, margin: "0 auto 48px", lineHeight: 1.7, fontWeight: 300 }}>
            Abode reads your CV, understands your career story, and surfaces roles
            that match — not just keywords, but actual fit.
          </p>

          {/* Stats row */}
          <div style={{ display: "flex", justifyContent: "center", gap: 48, marginBottom: 64, flexWrap: "wrap" }}>
            {[["2 min", "to apply"], ["AI-matched", "jobs only"], ["Zero spam", "guaranteed"]].map(([val, label]) => (
              <div key={val} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, color: "var(--text)" }}>{val}</div>
                <div style={{ fontSize: 13, color: "var(--text-dim)", marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Form Section */}
        <section style={{ maxWidth: 680, margin: "0 auto", padding: "0 24px 120px" }}>
          {step === "success" ? (
            <SuccessCard />
          ) : (
            <div style={{
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: var_radius_lg(), overflow: "hidden",
              boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
            }}>
              {/* Form header */}
              <div style={{
                padding: "32px 40px 28px",
                borderBottom: "1px solid var(--border)",
                background: "linear-gradient(135deg, var(--surface2) 0%, var(--surface) 100%)",
              }}>
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, color: "var(--text)", marginBottom: 8 }}>
                  Start your search
                </h2>
                <p style={{ color: "var(--text-muted)", fontSize: 15 }}>
                  Takes 2 minutes. We'll handle the rest.
                </p>
              </div>

              <form ref={formRef} onSubmit={handleSubmit} style={{ padding: "36px 40px" }}>
                {/* Section: About You */}
                <SectionLabel>About you</SectionLabel>

                <FormRow>
                  <FormField label="Email address" required>
                    <Input
                      type="email" name="email" placeholder="you@example.com"
                      value={form.email} onChange={handleChange} required
                    />
                  </FormField>
                  <FormField label="LinkedIn URL">
                    <Input
                      type="url" name="linkedin_url" placeholder="linkedin.com/in/yourname"
                      value={form.linkedin_url} onChange={handleChange}
                    />
                  </FormField>
                </FormRow>

                {/* CV Upload */}
                <div style={{ marginBottom: 28 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Upload CV <span style={{ color: "var(--text-dim)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(PDF, max 10MB)</span>
                  </label>
                  <div
                    {...getRootProps()}
                    style={{
                      border: `2px dashed ${isDragActive ? "var(--accent)" : cvFile ? "var(--green)" : "var(--border-hover)"}`,
                      borderRadius: "var(--radius)", padding: "28px 24px",
                      textAlign: "center", cursor: "pointer", transition: "all 0.2s ease",
                      background: isDragActive ? "var(--accent-glow)" : cvFile ? "rgba(78,203,141,0.05)" : "var(--bg2)",
                    }}
                  >
                    <input {...getInputProps()} />
                    {cvFile ? (
                      <div>
                        <div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
                        <div style={{ color: "var(--green)", fontWeight: 500, fontSize: 15 }}>{cvFile.name}</div>
                        <div style={{ color: "var(--text-dim)", fontSize: 13, marginTop: 4 }}>
                          {(cvFile.size / 1024 / 1024).toFixed(2)} MB · Click to replace
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>{isDragActive ? "📂" : "📄"}</div>
                        <div style={{ color: "var(--text)", fontWeight: 500, fontSize: 15, marginBottom: 4 }}>
                          {isDragActive ? "Drop your CV here" : "Drag & drop your CV"}
                        </div>
                        <div style={{ color: "var(--text-dim)", fontSize: 13 }}>or click to browse files</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Section: Preferences */}
                <SectionLabel>Job preferences</SectionLabel>

                <FormRow>
                  <FormField label="Desired role" required>
                    <Input
                      type="text" name="desired_role" placeholder="e.g. Product Manager"
                      value={form.desired_role} onChange={handleChange} required
                    />
                  </FormField>
                  <FormField label="Preferred location" required>
                    <Input
                      type="text" name="location" placeholder="e.g. Amsterdam, Berlin"
                      value={form.location} onChange={handleChange} required
                    />
                  </FormField>
                </FormRow>

                {/* Work type */}
                <div style={{ marginBottom: 28 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Work arrangement
                  </label>
                  <div style={{ display: "flex", gap: 10 }}>
                    {(["remote", "hybrid", "onsite"] as WorkType[]).map((type) => (
                      <button
                        key={type} type="button"
                        onClick={() => setForm((f) => ({ ...f, work_type: type }))}
                        style={{
                          flex: 1, padding: "12px 0", borderRadius: "var(--radius)",
                          border: `1px solid ${form.work_type === type ? "var(--accent)" : "var(--border)"}`,
                          background: form.work_type === type ? "var(--accent-glow)" : "var(--bg2)",
                          color: form.work_type === type ? "var(--accent2)" : "var(--text-muted)",
                          fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 500,
                          cursor: "pointer", transition: "all 0.15s ease",
                          textTransform: "capitalize",
                        }}
                      >
                        {type === "remote" ? "🌍" : type === "hybrid" ? "🏢" : "📍"} {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Salary */}
                <div style={{ marginBottom: 36 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Salary expectations <span style={{ color: "var(--text-dim)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
                  </label>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <select
                      name="currency" value={form.currency} onChange={handleChange}
                      style={{
                        padding: "12px 14px", background: "var(--bg2)", border: "1px solid var(--border)",
                        borderRadius: "var(--radius)", color: "var(--text)", fontFamily: "var(--font-body)",
                        fontSize: 14, cursor: "pointer", outline: "none",
                      }}
                    >
                      <option value="EUR">€ EUR</option>
                      <option value="GBP">£ GBP</option>
                      <option value="USD">$ USD</option>
                      <option value="CHF">Fr CHF</option>
                    </select>
                    <Input
                      type="number" name="salary_min" placeholder="Min (e.g. 60000)"
                      value={form.salary_min} onChange={handleChange}
                      style={{ flex: 1 }}
                    />
                    <span style={{ color: "var(--text-dim)", fontSize: 14 }}>to</span>
                    <Input
                      type="number" name="salary_max" placeholder="Max (e.g. 90000)"
                      value={form.salary_max} onChange={handleChange}
                      style={{ flex: 1 }}
                    />
                  </div>
                </div>

                {step === "error" && (
                  <div style={{
                    background: "rgba(224,92,106,0.1)", border: "1px solid rgba(224,92,106,0.3)",
                    borderRadius: "var(--radius)", padding: "14px 16px", marginBottom: 20,
                    color: "#e05c6a", fontSize: 14,
                  }}>
                    ⚠️ {errorMsg || "Something went wrong. Please try again."}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={step === "submitting"}
                  style={{
                    width: "100%", padding: "16px 24px",
                    background: step === "submitting"
                      ? "var(--surface2)"
                      : "linear-gradient(135deg, var(--accent) 0%, #b8941a 100%)",
                    border: "none", borderRadius: "var(--radius)", cursor: step === "submitting" ? "default" : "pointer",
                    color: step === "submitting" ? "var(--text-muted)" : "var(--bg)",
                    fontFamily: "var(--font-body)", fontSize: 16, fontWeight: 600,
                    letterSpacing: "0.01em", transition: "all 0.2s ease",
                    boxShadow: step === "submitting" ? "none" : "0 8px 32px rgba(200,169,110,0.25)",
                  }}
                >
                  {step === "submitting" ? "Submitting..." : "Find my ideal jobs →"}
                </button>

                <p style={{ textAlign: "center", color: "var(--text-dim)", fontSize: 13, marginTop: 16 }}>
                  We respect your privacy. No spam, no data selling, ever.
                </p>
              </form>
            </div>
          )}
        </section>

        {/* How it works */}
        <section style={{ maxWidth: 960, margin: "0 auto", padding: "0 24px 120px", textAlign: "center" }}>
          <div style={{ marginBottom: 48 }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 700, color: "var(--text)", marginBottom: 16 }}>
              How Abode works
            </h2>
            <p style={{ color: "var(--text-muted)", maxWidth: 480, margin: "0 auto", fontSize: 16 }}>
              Three steps to stop applying into the void.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
            {[
              { n: "01", icon: "📋", title: "Share your story", desc: "Upload your CV and tell us what you're looking for. Takes under two minutes." },
              { n: "02", icon: "🤖", title: "AI does the work", desc: "Our model reads your profile deeply — skills, experience, tone — and matches against thousands of roles." },
              { n: "03", icon: "✉️", title: "Receive curated matches", desc: "You get a shortlist of jobs that actually fit. No noise, just signal." },
            ].map((card) => (
              <div key={card.n} style={{
                background: "var(--surface)", border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)", padding: "32px 28px", textAlign: "left",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                  <span style={{ fontSize: 36 }}>{card.icon}</span>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 48, fontWeight: 900, color: "var(--border)", lineHeight: 1 }}>{card.n}</span>
                </div>
                <h3 style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "var(--text)", marginBottom: 10 }}>{card.title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: 15, lineHeight: 1.6 }}>{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer style={{
          borderTop: "1px solid var(--border)", padding: "32px 48px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          flexWrap: "wrap", gap: 16,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, color: "var(--text-muted)" }}>abode</span>
          </div>
          <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
            © {new Date().getFullYear()} Abode. Built for job seekers who are tired of the noise.
          </p>
        </footer>
      </div>
    </main>
  );
}

// ── Helper components ──────────────────────────────────────────────────────────

function var_radius_lg() { return "20px"; }

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      background: "rgba(78,203,141,0.1)", border: "1px solid rgba(78,203,141,0.2)",
      color: "var(--green)", borderRadius: 100, padding: "4px 12px", fontSize: 12, fontWeight: 500,
    }}>{children}</span>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 600, color: "var(--text-dim)", textTransform: "uppercase",
      letterSpacing: "0.12em", marginBottom: 16, paddingBottom: 12,
      borderBottom: "1px solid var(--border)",
      display: "flex", alignItems: "center", gap: 10,
    }}>
      <span style={{ flex: 1 }}>{children}</span>
    </div>
  );
}

function FormRow({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 0 }}>
      {children}
    </div>
  );
}

function FormField({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>
        {label}{required && <span style={{ color: "var(--accent)", marginLeft: 4 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

function Input({ style, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { style?: React.CSSProperties }) {
  return (
    <input
      {...props}
      style={{
        width: "100%", padding: "12px 14px",
        background: "var(--bg2)", border: "1px solid var(--border)",
        borderRadius: "var(--radius)", color: "var(--text)",
        fontFamily: "var(--font-body)", fontSize: 15, outline: "none",
        transition: "border-color 0.15s ease",
        ...style,
      }}
      onFocus={(e) => { e.target.style.borderColor = "var(--accent)"; if (props.onFocus) props.onFocus(e); }}
      onBlur={(e) => { e.target.style.borderColor = "var(--border)"; if (props.onBlur) props.onBlur(e); }}
    />
  );
}

function SuccessCard() {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid rgba(78,203,141,0.25)",
      borderRadius: "20px", padding: "64px 40px", textAlign: "center",
      boxShadow: "0 0 80px rgba(78,203,141,0.08)",
    }}>
      <div style={{ fontSize: 64, marginBottom: 24 }}>🎉</div>
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, color: "var(--text)", marginBottom: 16 }}>
        You're on the list.
      </h2>
      <p style={{ color: "var(--text-muted)", fontSize: 17, maxWidth: 400, margin: "0 auto 32px", lineHeight: 1.7 }}>
        We're processing your profile now. Expect curated job matches in your inbox within 24 hours.
      </p>
      <div style={{
        display: "inline-flex", gap: 8, alignItems: "center",
        background: "rgba(78,203,141,0.1)", border: "1px solid rgba(78,203,141,0.2)",
        borderRadius: 100, padding: "10px 20px", color: "var(--green)", fontSize: 14,
      }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)", display: "inline-block" }} />
        Profile submitted successfully
      </div>
    </div>
  );
}
