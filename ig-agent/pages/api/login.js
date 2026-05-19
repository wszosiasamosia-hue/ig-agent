import { serialize } from "cookie";

export default function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { password } = req.body;

  if (password === process.env.ACCESS_PASSWORD) {
    res.setHeader(
      "Set-Cookie",
      serialize("agent_access", process.env.ACCESS_PASSWORD, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365, // 1 rok
        path: "/",
      })
    );
    return res.status(200).json({ ok: true });
  }

  return res.status(401).json({ error: "Invalid password" });
}
