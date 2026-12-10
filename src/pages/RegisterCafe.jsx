import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Store } from "lucide-react";
import { slugify } from "../data/cafeStore";
import { supabase } from "../lib/supabase";
import { useToast } from "../components/Toast";

export default function RegisterCafe() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [authorized, setAuthorized] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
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

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      try {
        const { data: isAdmin, error: accessError } = await supabase.rpc("is_admin");
        if (!active) return;
        if (accessError || !isAdmin) {
          navigate("/admin/login", { replace: true });
          return;
        }
        setAuthorized(true);
      } catch {
        if (active) navigate("/admin/login", { replace: true });
      } finally {
        if (active) setCheckingAccess(false);
      }
    }

    verifyAdmin();
    return () => { active = false; };
  }, [navigate]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "name" ? { slug: slugify(value) } : {}),
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: registrationError } = await supabase.functions.invoke("admin-create-owner", {
        body: form,
      });
      if (registrationError) {
        let message = registrationError.message || "Unable to create the owner account.";
        const response = registrationError.context;
        if (response && typeof response.json === "function") {
          try {
            const responseBody = await response.clone().json();
            if (typeof responseBody.error === "string") message = responseBody.error;
          } catch {}
        }
        throw new Error(message);
      }

      showToast("Owner account created.");
      navigate("/admin", { replace: true });
    } catch (registrationError) {
      const message = registrationError.message || "Unable to create the owner account.";
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  if (checkingAccess) return <div className="min-h-screen flex items-center justify-center">Checking admin access...</div>;
  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#263B32] flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#173B30] text-[#E9C99A] flex items-center justify-center">
            <Store size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Register Store</h1>
            <p className="text-sm text-gray-500">Create an owner login and store profile</p>
          </div>
        </div>

        {error && <p className="mb-4 rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error}</p>}

        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium">
            Store name
            <input required name="name" value={form.name} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
            <span className="mt-1 block text-xs font-normal text-gray-500">Special characters are supported, for example Café or Niño.</span>
          </label>

          <label className="block text-sm font-medium">
            Store URL
            <div className="mt-1 flex items-center border rounded-lg overflow-hidden">
              <span className="px-3 text-gray-400 text-sm">/{slugify(form.business_type)}/{slugify(form.locale)}/</span>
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
            Store logo URL
            <input name="logo_url" type="url" placeholder="https://example.com/logo.png" value={form.logo_url} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-medium">
              Business type
              <select name="business_type" value={form.business_type} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full bg-white">
                <option value="cafe">Cafe</option>
                <option value="restaurant">Restaurant</option>
                <option value="bar">Bar</option>
                <option value="bar_and_restaurant">Bar and Restaurant</option>
                <option value="cafe_and_bar">Cafe and Bar</option>
                <option value="bar_and_cafe">Bar and Cafe</option>
                <option value="store">Store</option>
                <option value="shop">Shop</option>
                <option value="hobby_shop">Hobby Shop</option>
              </select>
            </label>

            <label className="block text-sm font-medium">
              Locale
              <input required name="locale" placeholder="Tarlac" value={form.locale} onChange={updateField} className="mt-1 border rounded-lg p-3 w-full" />
            </label>
          </div>

          <button disabled={loading} className="w-full bg-[#173B30] text-white py-3 rounded-lg font-bold">
            {loading ? "Creating store..." : "Register Store"}
          </button>
        </form>

        <p className="text-center text-sm mt-5 text-gray-500">
          <Link to="/admin" className="text-[#173B30] font-bold">Back to Admin Access</Link>
        </p>
      </div>
    </div>
  );
}
