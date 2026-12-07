import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ExternalLink, LogOut, Save, UserPlus } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useToast } from "../components/Toast";
import ThemedCategoryImage from "../components/ThemedCategoryImage";
import { slugify } from "../data/cafeStore";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [savedId, setSavedId] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadOwners() {
      const { data, error: loadError } = await supabase.rpc("admin_list_owners");
      if (!active) return;

      if (loadError) {
        setError(loadError.message);
      } else {
        setOwners(data || []);
      }
      setLoading(false);
    }

    loadOwners();
    return () => { active = false; };
  }, []);

  const updateOwner = (cafeId, updates) => {
    setOwners((current) => current.map((owner) => (
      owner.cafe_id === cafeId ? { ...owner, ...updates } : owner
    )));
    setSavedId(null);
  };

  const saveOwner = async (owner) => {
    setError("");
    setSavingId(owner.cafe_id);
    try {
      const { error: saveError } = await supabase.rpc("admin_update_cafe_access", {
        p_cafe_id: owner.cafe_id,
        p_is_active: owner.is_active,
        p_menu_starts_on: owner.menu_starts_on || null,
        p_menu_ends_on: owner.menu_ends_on || null,
      });

      if (saveError) throw saveError;
      setSavedId(owner.cafe_id);
      showToast("Owner access settings updated.");
    } catch (saveError) {
      const message = saveError.message || "Unable to update owner access settings.";
      setError(message);
      showToast(message, "error");
    } finally {
      setSavingId(null);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login", { replace: true });
  };

  return (
    <main className="min-h-screen bg-[#F7F4ED] text-[#263B32]">
      <header className="bg-[#173B30] text-white px-5 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ThemedCategoryImage
              src={`${import.meta.env.BASE_URL}ph-quickserve-qs-monogram.svg`}
              alt="PH QuickServe"
              theme={{ primary: "#173B30", background: "#F7F4ED" }}
              className="h-10 w-10 rounded-lg object-contain p-1"
              style={{ backgroundColor: "#173B30" }}
            />
            <div>
              <h1 className="text-2xl font-bold">PH QuickServe</h1>
              <p className="text-sm text-white/70">Admin Access</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/admin/register" className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-medium hover:bg-white/20">
              <UserPlus size={16} /> Register Store
            </Link>
            <button type="button" onClick={logout} className="inline-flex items-center gap-2 text-sm text-red-300 hover:text-red-100">
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto p-5">
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error}</p>}

        {loading ? (
          <p className="py-10 text-center text-gray-500">Loading owners...</p>
        ) : error && owners.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-semibold">Admin access required</p>
            <button type="button" onClick={() => navigate("/admin/login", { replace: true })} className="mt-3 text-sm underline">Go to admin sign in</button>
          </div>
        ) : owners.length === 0 ? (
          <p className="py-10 text-center text-gray-500">No store owners found.</p>
        ) : (
          <div className="overflow-x-auto border border-[#d9ddd7] rounded-lg bg-white">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#edf0eb] text-xs uppercase text-gray-600">
                <tr>
                  <th scope="col" className="px-4 py-3">Owner</th>
                  <th scope="col" className="px-4 py-3">Store</th>
                  <th scope="col" className="px-4 py-3">Active</th>
                  <th scope="col" className="px-4 py-3">Valid from</th>
                  <th scope="col" className="px-4 py-3">Valid until</th>
                  <th scope="col" className="px-4 py-3">Open</th>
                  <th scope="col" className="px-4 py-3"><span className="sr-only">Save</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e8e3]">
                {owners.map((owner) => (
                  <tr key={owner.cafe_id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{owner.owner_email || "Unassigned owner"}</div>
                      <div className="mt-1 max-w-[220px] truncate text-xs text-gray-500" title={owner.owner_id || ""}>{owner.owner_id || "No owner ID"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{owner.cafe_name}</div>
                      <div className="mt-1 text-xs text-gray-500">/{slugify(owner.business_type || "cafe")}/{owner.locale}/{owner.slug}</div>
                    </td>
                    <td className="px-4 py-3">
                      <label className="inline-flex items-center gap-2">
                        <input type="checkbox" checked={owner.is_active} onChange={(event) => updateOwner(owner.cafe_id, { is_active: event.target.checked })} className="h-4 w-4 accent-[#173B30]" />
                        <span>{owner.is_active ? "Active" : "Inactive"}</span>
                      </label>
                    </td>
                    <td className="px-4 py-3">
                      <input aria-label={`Valid from for ${owner.cafe_name}`} type="date" value={owner.menu_starts_on || ""} onChange={(event) => updateOwner(owner.cafe_id, { menu_starts_on: event.target.value })} className="rounded border border-gray-300 px-2 py-2" />
                    </td>
                    <td className="px-4 py-3">
                      <input aria-label={`Valid until for ${owner.cafe_name}`} type="date" value={owner.menu_ends_on || ""} onChange={(event) => updateOwner(owner.cafe_id, { menu_ends_on: event.target.value })} className="rounded border border-gray-300 px-2 py-2" />
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={`/${slugify(owner.business_type || "cafe")}/${owner.locale}/${owner.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${owner.cafe_name} menu in a new tab`}
                        className="inline-flex items-center gap-1 text-[#173B30] hover:underline"
                      >
                        <ExternalLink size={15} /> Open
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={() => saveOwner(owner)} disabled={savingId === owner.cafe_id} aria-label={`Save access settings for ${owner.cafe_name}`} title={savedId === owner.cafe_id ? "Saved" : "Save changes"} className="inline-flex h-9 w-9 items-center justify-center rounded border border-gray-300 text-[#173B30] hover:bg-[#edf0eb] disabled:opacity-50">
                        <Save size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}