import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Store } from "lucide-react";
import { registerCafe, slugify } from "../data/cafeStore";

export default function RegisterCafe({ onAuthenticated }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    email: "",
    password: "",
    primary_color: "#173B30",
    accent_color: "#E9C99A",
    background_color: "#F7F4ED",
    logo_url: "",
    business_type: "cafe",
    locale: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "name" ? { slug: slugify(value) } : {}),
    }));
  };

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#263B32] flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#173B30] text-[#E9C99A] flex items-center justify-center">
            <Store size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Register your cafe</h1>
            <p className="text-sm text-gray-500">Create a menu and owner account</p>
          </div>
        </div>

        {error && <p className="mb-4 rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error}</p>}

        <form onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          setLoading(true);
          try {
            const session = await registerCafe(form);
            onAuthenticated(session);
            navigate("/owner/dashboard", { replace: true });
          } catch (err) {
            setError(err.message);
          } finally {
            setLoading(false);
          }
        }} className="space-y-4">
          <label className="block text-sm font-medium">
            Cafe name
            <input required name="name" value={form.name} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
          </label>

          <label className="block text-sm font-medium">
            Cafe URL
            <div className="mt-1 flex items-center border rounded-lg overflow-hidden">
              <span className="px-3 text-gray-400 text-sm">/cafe/{slugify(form.locale)}/</span>
              <input required name="slug" value={form.slug} onChange={updateField} className="p-3 flex-1 outline-none" />
            </div>
          </label>

          <label className="block text-sm font-medium">
            Description
            <textarea name="description" value={form.description} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
          </label>

          <label className="block text-sm font-medium">
            Owner email
            <input required type="email" name="email" value={form.email} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
          </label>

          <label className="block text-sm font-medium">
            Password
            <input required type="password" minLength="6" name="password" value={form.password} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
          </label>

          <label className="block text-sm font-medium">
            Cafe logo URL
            <input name="logo_url" type="url" placeholder="https://example.com/logo.png" value={form.logo_url} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-medium">
              Business type
              <select name="business_type" value={form.business_type} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full bg-white">
                <option value="cafe">Cafe</option>
                <option value="restaurant">Restaurant</option>
              </select>
            </label>

            <label className="block text-sm font-medium">
              Locale
              <input required name="locale" placeholder="Tarlac" value={form.locale} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
            </label>
          </div>

          <button disabled={loading} className="w-full bg-[#173B30] text-white py-3 rounded-lg font-bold">
            {loading ? "Creating cafe..." : "Register Cafe"}
          </button>
        </form>

        <p className="text-center text-sm mt-5 text-gray-500">
          Already registered? <Link to="/owner/login" className="text-[#173B30] font-bold">Owner login</Link>
        </p>
      </div>
    </div>
  );
}
