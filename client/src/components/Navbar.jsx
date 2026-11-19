
import { Link, useNavigate } from "react-router-dom";
import { Plane, Menu, X, User, LogOut, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function Navbar() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Fetch the user's actual role from the backend
  useEffect(() => {
    let isMounted = true;

    const checkAdminRole = async () => {
      if (!isAuthenticated) {
        setIsAdmin(false);
        return;
      }

      try {
        const response = await api.get("/users/profile");

        if (isMounted) {
          setIsAdmin(response.data.user?.role === "admin");
        }
      } catch (error) {
        console.error("Could not check admin role:", error);

        if (isMounted) {
          setIsAdmin(false);
        }
      }
    };

    checkAdminRole();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  const handleLogout = () => {
    setIsAdmin(false);
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <Plane size={24} />
          </div>

          <span className="text-xl font-bold text-gray-900">
            TravelCircle <span className="text-blue-600">AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 md:flex">
          <Link to="/" className="font-medium text-gray-600 transition hover:text-blue-600">
            Home
          </Link>

          <Link to="/explore" className="font-medium text-gray-600 transition hover:text-blue-600">
            Explore Trips
          </Link>

          <Link to="/ai-planner" className="font-medium text-gray-600 transition hover:text-blue-600">
            AI Planner
          </Link>

          {isAuthenticated && (
            <>
              <Link to="/my-ai-plans" className="text-gray-600 transition hover:text-blue-600">
                My AI Plans
              </Link>

              <Link to="/my-trips" className="font-medium text-gray-600 transition hover:text-blue-600">
                My Trips
              </Link>
            </>
          )}

          {/* Admin-only link */}
          {isAuthenticated && isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-2 font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              <ShieldCheck size={18} />
              Admin Dashboard
            </Link>
          )}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 md:flex">
          {!loading &&
            (isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 rounded-xl px-3 py-2 font-medium text-gray-700 transition hover:bg-blue-50 hover:text-blue-600"
                >
                  <User size={18} />
                  <span>{user?.name || "My Profile"}</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-100"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 font-semibold text-blue-600 transition hover:bg-blue-50"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
                >
                  Get Started
                </Link>
              </>
            ))}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">

            <Link to="/" onClick={closeMenu} className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-blue-50">
              Home
            </Link>

            <Link to="/explore" onClick={closeMenu} className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-blue-50">
              Explore Trips
            </Link>

            <Link to="/ai-planner" onClick={closeMenu} className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-blue-50">
              AI Planner
            </Link>

            {isAuthenticated && (
              <>
                <Link to="/my-ai-plans" onClick={closeMenu} className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-blue-50">
                  My AI Plans
                </Link>

                <Link to="/my-trips" onClick={closeMenu} className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-blue-50">
                  My Trips
                </Link>

                <Link to="/profile" onClick={closeMenu} className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-blue-50">
                  My Profile
                </Link>
              </>
            )}

            {/* Admin-only mobile link */}
            {isAuthenticated && isAdmin && (
              <Link
                to="/admin"
                onClick={closeMenu}
                className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <ShieldCheck size={18} />
                Admin Dashboard
              </Link>
            )}

            {!loading &&
              (isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-left font-semibold text-red-600 hover:bg-red-100"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              ) : (
                <>
                  <Link to="/login" onClick={closeMenu} className="rounded-lg px-3 py-2 font-semibold text-blue-600 hover:bg-blue-50">
                    Login
                  </Link>

                  <Link to="/register" onClick={closeMenu} className="rounded-lg bg-blue-600 px-3 py-2 text-center font-semibold text-white hover:bg-blue-700">
                    Get Started
                  </Link>
                </>
              ))}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
