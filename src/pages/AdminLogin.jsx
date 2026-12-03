import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    const { data: isAdmin, error: roleError } = await supabase.rpc("is_admin");

    if (roleError || !isAdmin) {
      await supabase.auth.signOut();
      setError(roleError?.message || "This account does not have admin access.");
      setLoading(false);
      return;
    }

    navigate("/admin", { replace: true });
  };

  return (
    <main className="min-h-screen bg-[#F7F4ED] text-[#263B32] flex items-center justify-center p-5">
      <section className="w-full max-w-md bg-white rounded-xl shadow-sm p-6">
        <div className="w-12 h-12 mx-auto mb-4 rounded-lg bg-[#173B30] text-white flex items-center justify-center">
          <LockKeyhole size={22} />
        </div>
        <h1 className="text-2xl font-bold text-center">Admin sign in</h1>

        {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error}</p>}

        <form onSubmit={submit} className="space-y-4 mt-6">
          <label className="block text-sm font-medium">
            Email
            <input required type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 border rounded-lg p-3 w-full" />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 border rounded-lg p-3 w-full" />
          </label>
          <button disabled={loading} className="w-full bg-[#173B30] text-white py-3 rounded-lg font-bold disabled:opacity-60">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm mt-5 text-gray-500">
          <Link to="/owner/login" className="hover:underline">Back to owner login</Link>
        </p>
      </section>
    </main>
  );
}