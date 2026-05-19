import { useState } from "react";
import Head from "next/head";

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      window.location.href = "/";
    } else {
      setError(true);
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Instagram Content Agent</title>
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet" />
      </Head>
      <div style={styles.page}>
        <div style={styles.card}>
          <div style={styles.logo}>✦</div>
          <h1 style={styles.title}>Content Agent</h1>
          <p style={styles.subtitle}>Wpisz hasło dostępu otrzymane po zakupie</p>
          <form onSubmit={handleSubmit} style={styles.form}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Hasło dostępu"
              style={{ ...styles.input, ...(error ? styles.inputError : {}) }}
              autoFocus
            />
            {error && <p style={styles.errorMsg}>Nieprawidłowe hasło. Sprawdź email z potwierdzeniem zakupu.</p>}
            <button type="submit" disabled={!password || loading} style={styles.btn}>
              {loading ? "Weryfikacja…" : "Wejdź →"}
            </button>
          </form>
          <p style={styles.help}>Nie masz dostępu? <a href="https://twojsklep.pl" style={styles.link}>Kup tutaj</a></p>
        </div>
      </div>
    </>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0a", fontFamily: "'DM Sans', sans-serif", padding: "1rem" },
  card: { background: "#111", border: "1px solid #222", borderRadius: 24, padding: "2.5rem 2rem", width: "100%", maxWidth: 400, textAlign: "center" },
  logo: { fontSize: 36, color: "#FF6B00", marginBottom: 12 },
  title: { fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: "#fff", margin: "0 0 8px" },
  subtitle: { color: "#666", fontSize: 14, margin: "0 0 2rem", lineHeight: 1.6 },
  form: { display: "flex", flexDirection: "column", gap: 12 },
  input: { padding: "14px 16px", background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 12, color: "#fff", fontSize: 15, outline: "none", fontFamily: "'DM Sans', sans-serif" },
  inputError: { borderColor: "#ef4444" },
  errorMsg: { color: "#ef4444", fontSize: 13, margin: 0, textAlign: "left" },
  btn: { padding: "14px", background: "#FF6B00", color: "#fff", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "'Syne', sans-serif", letterSpacing: 0.5 },
  help: { marginTop: "1.5rem", color: "#444", fontSize: 13 },
  link: { color: "#FF6B00", textDecoration: "none" },
};
