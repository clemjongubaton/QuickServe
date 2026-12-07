import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Coffee, LockKeyhole } from "lucide-react";
import { loginOwner } from "../data/cafeStore";
import { useToast } from "../components/Toast";

export default function OwnerLogin({ onAuthenticated }) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const session = await loginOwner(email, password);
      onAuthenticated(session);
      showToast("Login successful.");
      navigate("/owner/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#263B32] flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm p-6">
        <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[#173B30] text-[#E9C99A] flex items-center justify-center">
          <Coffee size={24} />
        </div>
        <h1 className="text-2xl font-bold text-center">Owner login</h1>
        <p className="text-sm text-gray-500 text-center mt-1 mb-6">Manage your menu</p>

        {error && <p className="mb-4 rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error}</p>}

        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 border rounded-lg p-3 w-full" />
          </label>

          <label className="block text-sm font-medium">
            Password
            <div className="mt-1 border rounded-lg px-3 flex items-center">
              <LockKeyhole size={16} className="text-gray-400" />
              <input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="p-3 flex-1 outline-none" />
            </div>
          </label>

          <button disabled={loading} className="w-full bg-[#173B30] text-white py-3 rounded-lg font-bold">
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-sm mt-5 text-gray-500">
          Need an owner account? <a href="mailto:phquickserve@gmail.com?subject=Store%20Registration" className="text-[#173B30] font-bold">Contact PH QuickServe</a>
        </p>

        <p className="text-center text-xs mt-4 text-gray-400">
          <Link to="/admin/login" className="hover:underline">Admin sign in</Link>
        </p>

      </div>
    </div>
  );
}
