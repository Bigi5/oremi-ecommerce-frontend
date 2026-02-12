// src/admin/Sidebar.tsx
import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const menus = [
    { name: "Dashboard", path: "/admin/dashboard" },
    { name: "Produits", path: "/admin/products" },
    { name: "Commandes", path: "/admin/orders" },
    // ajoute tes autres menus ici
  ];

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-4">
      <nav className="flex flex-col space-y-2">
        {menus.map((menu) => (
          <NavLink
            key={menu.path}
            to={menu.path}
            className={({ isActive }) =>
              `px-4 py-2 rounded hover:bg-gray-700 ${
                isActive ? "bg-blue-600" : ""
              }`
            }
          >
            {menu.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
