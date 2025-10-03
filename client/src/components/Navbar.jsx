import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../redux/slices/authSlice";
import { FaShoppingCart, FaUserCircle } from "react-icons/fa";
import { clearCart } from "../redux/slices/cartSlice";

export default function Navbar() {
  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    navigate("/");
  };

  return (
    <nav className="bg-white shadow sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo / Home */}
        <Link
          to="/"
          className="text-2xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 bg-clip-text text-transparent"
        >
          Mini E-Commerce
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "text-indigo-600 font-medium" : "text-gray-600"
            }
          >
            Home
          </NavLink>

          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                isActive ? "text-indigo-600 font-medium" : "text-gray-600"
              }
            >
              Admin
            </NavLink>
          )}
        </div>

        {/* Auth section */}
        <div className="flex items-center gap-4">
          {user?.role !== "admin" && (
            <NavLink
              to="/cart"
              className="relative flex items-center gap-1 text-gray-600 hover:text-indigo-600"
            >
              <FaShoppingCart className="text-lg" />
              <span className="hidden md:inline">Cart</span>
              {items?.length > 0 && (
                <span className="absolute -top-2 -right-3 bg-indigo-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {items.length}
                </span>
              )}
            </NavLink>
          )}

          {!user ? (
            <>
              <Link
                to="/login"
                className="text-sm text-gray-600 hover:text-indigo-600"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm text-gray-600 hover:text-indigo-600"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <FaUserCircle className="text-gray-500 text-xl" />
              <span className="text-sm">{user.name || user.email}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1 bg-rose-500 text-white rounded text-sm hover:bg-rose-600"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
