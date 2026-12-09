import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ExternalLink, KeyRound, LogOut, Save, UserPlus } from "lucide-react";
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
  const [passwordOwner, setPasswordOwner] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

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

  const selectPasswordOwner = (owner) => {
    setPasswordOwner(owner);
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  const updatePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const { data, error: updateError } = await supabase.functions.invoke("admin-update-owner-password", {
        body: { cafe_id: passwordOwner.cafe_id, password: newPassword },
      });
      if (updateError) {
        let message = updateError.message || "Unable to update the owner password.";
        const response = updateError.context;
        if (response && typeof response.json === "function") {
          try {
            const responseBody = await response.clone().json();
            if (typeof responseBody.error === "string") message = responseBody.error;
          } catch (parseError) {
            console.error("Unable to read password update error:", parseError);
          }
        }
        throw new Error(message);
      }
      if (data?.success !== true) throw new Error("Unable to confirm the password update.");

      selectPasswordOwner(null);
      showToast("Owner password updated.");
    } catch (updateError) {
      const message = updateError.message || "Unable to update the owner password.";
      setPasswordError(message);
      showToast(message, "error");
    } finally {
      setSavingPassword(false);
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

        {passwordOwner && (
          <section key={passwordOwner.cafe_id} aria-labelledby="password-heading" className="mb-5 rounded-xl border border-[#d9ddd7] bg-white p-5">
            <h2 id="password-heading" className="text-lg font-bold">Update owner password</h2>
            <p className="mt-1 text-sm text-gray-600">{passwordOwner.cafe_name} · {passwordOwner.owner_email}</p>
            <form onSubmit={updatePassword} className="mt-4 max-w-md space-y-3">
              <label className="block text-sm font-medium">
                New password
                <input required autoFocus minLength="8" maxLength="1024" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="mt-1 w-full rounded-lg border p-3" />
              </label>
              <label className="block text-sm font-medium">
                Confirm new password
                <input required minLength="8" maxLength="1024" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-1 w-full rounded-lg border p-3" />
              </label>
              <p className="text-xs text-gray-500">Use at least 8 characters. Supabase password requirements also apply.</p>
              {passwordError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{passwordError}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={savingPassword} className="rounded-lg bg-[#173B30] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
                  {savingPassword ? "Updating..." : "Update password"}
                </button>
                <button type="button" disabled={savingPassword} onClick={() => selectPasswordOwner(null)} className="rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50">Cancel</button>
              </div>
            </form>
          </section>
        )}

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
                  <th scope="col" className="px-4 py-3">Actions</th>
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
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => saveOwner(owner)} disabled={savingId === owner.cafe_id} aria-label={`Save access settings for ${owner.cafe_name}`} title="Save active status and dates" className="inline-flex h-9 items-center gap-1 rounded bg-[#173B30] px-3 text-white hover:opacity-90 disabled:opacity-50">
                          <Save size={16} /> {savingId === owner.cafe_id ? "Saving..." : savedId === owner.cafe_id ? "Saved" : "Save"}
                        </button>
                        <button type="button" disabled={!owner.owner_id || savingPassword} onClick={() => selectPasswordOwner(owner)} aria-label={`Update password for ${owner.cafe_name}`} title="Update owner password" className="inline-flex h-9 w-9 items-center justify-center rounded border border-gray-300 text-[#173B30] hover:bg-[#edf0eb] disabled:opacity-50">
                          <KeyRound size={16} />
                        </button>
                      </div>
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