import { useEffect, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";

import CustomerMenu from "./pages/CustomerMenu";
import OwnerDashboard from "./pages/OwnerDashboard";
import OwnerLogin from "./pages/OwnerLogin";
import RegisterCafe from "./pages/RegisterCafe";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";
import { supabase } from "./lib/supabase";
import { trackStoreView } from "./lib/analytics";
import { ToastProvider, useToast } from "./components/Toast";

import { initialCafe, initialMenu } from "./data/menu";
import {
  clearSession,
  getCafeBySlug,
  getCafeMenu,
  getOwnerCafe,
  saveCafeMenu,
} from "./data/cafeStore";

function CustomerRoute({ businessTypeOverride }) {
  const { businessType, locale, slug } = useParams();
  const resolvedBusinessType = businessTypeOverride || businessType;
  const [cafe, setCafe] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const pathname = window.location.pathname;

    async function load() {
      try {
        const foundCafe = await getCafeBySlug(slug, locale, resolvedBusinessType);
        if (!active) return;

        const today = new Date().toISOString().slice(0, 10);
        const outsideMenuDateRange = foundCafe && (
          (foundCafe.menu_starts_on && foundCafe.menu_starts_on > today)
          || (foundCafe.menu_ends_on && foundCafe.menu_ends_on < today)
        );

        if (!foundCafe || foundCafe.is_active === false || outsideMenuDateRange) {
          setCafe(null);
          setMenu([]);
          setLoading(false);
          return;
        }

        const foundMenu = await getCafeMenu(foundCafe.id);
        if (!active) return;
        setCafe(foundCafe);
        setMenu(foundMenu);
        if (import.meta.env.PROD) {
          try {
            trackStoreView(pathname);
          } catch (error) {
            console.error("Could not record store view:", error);
          }
        }
      } catch {
        if (active) setCafe(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, [resolvedBusinessType, slug, locale]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading menu...</div>;
  if (!cafe) return <NotFound />;

  return <CustomerMenu key={cafe.id} cafe={cafe} menu={menu} />;
}

function AppContent() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [cafe, setCafe] = useState(initialCafe);
  const [menu, setMenu] = useState(initialMenu);
  const menuSaveQueue = useRef(Promise.resolve());
  const [loadingSession, setLoadingSession] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const sessionPromise = supabase.auth.getSession();
        const timeoutPromise = new Promise((resolve) =>
          setTimeout(() => resolve({ data: { session: null } }), 5000)
        );

        const result = await Promise.race([sessionPromise, timeoutPromise]);
        const authUser = result.data?.session?.user;

        if (authUser && active) {
          try {
            const ownerCafe = await Promise.race([
              getOwnerCafe(authUser.id),
              new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Cafe lookup timed out")), 5000)
              ),
            ]);

            if (active) {
              setSession({ ownerId: authUser.id, cafeId: ownerCafe?.id });

              if (ownerCafe) {
                setCafe(ownerCafe);

                try {
                  const ownerMenu = await Promise.race([
                    getCafeMenu(ownerCafe.id),
                    new Promise((_, reject) =>
                      setTimeout(() => reject(new Error("Menu lookup timed out")), 5000)
                    ),
                  ]);
                  if (active) setMenu(ownerMenu);
                } catch (menuError) {
                  console.error("Unable to load cafe menu:", menuError);
                }
              }
            }
          } catch (cafeError) {
            console.error("Unable to restore owner cafe:", cafeError);
          }
        }
      } catch (sessionError) {
        console.error("Unable to restore Supabase session:", sessionError);
      } finally {
        if (active) setLoadingSession(false);
      }
    }

    restoreSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, authSession) => {
      if (!authSession) {
        setSession(null);
        setCafe(initialCafe);
        setMenu(initialMenu);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const authenticate = async (nextSession) => {
    setSession(nextSession);
    const ownerCafe = await getOwnerCafe(nextSession.ownerId);

    if (ownerCafe) {
      setCafe(ownerCafe);
      setMenu(await getCafeMenu(ownerCafe.id));
    }
  };

  const setOwnerMenu = async (nextMenu) => {
    const nextValue = typeof nextMenu === "function" ? nextMenu(menu) : nextMenu;
    setMenu(nextValue);

    if (session?.cafeId) {
      const cafeId = session.cafeId;
      menuSaveQueue.current = menuSaveQueue.current.then(() => saveCafeMenu(cafeId, nextValue)).catch((error) => {
        console.error("Unable to save cafe menu:", error);
        showToast(error.message || "Unable to save menu. Check the database migration.", "error");
      });
      await menuSaveQueue.current;
    }
  };

  const logout = async () => {
    await clearSession();
    setSession(null);
    setCafe(initialCafe);
    setMenu(initialMenu);
    navigate("/owner/login", { replace: true });
    showToast("Logged out successfully.");
  };

  if (loadingSession) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <Routes>
      <Route path="/owner/login" element={<OwnerLogin onAuthenticated={authenticate} />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/register" element={<RegisterCafe />} />
      <Route path="/cafe/:locale/:slug" element={<CustomerRoute businessTypeOverride="cafe" />} />
      <Route path="/:businessType/:locale/:slug" element={<CustomerRoute />} />
      <Route path="/cafe/:slug" element={<CustomerRoute />} />
      <Route
        path="/owner/dashboard"
        element={
          session ? (
            <OwnerDashboard
              cafe={cafe}
              setCafe={setCafe}
              menu={menu}
              setMenu={setOwnerMenu}
              onLogout={logout}
            />
          ) : (
            <Navigate to="/owner/login" replace />
          )
        }
      />
      <Route path="/" element={<Navigate to="/owner/login" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </BrowserRouter>
  );
}
