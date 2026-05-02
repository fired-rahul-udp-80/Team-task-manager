import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../services/api";

const Layout = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data.user);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUser();
  }, []);

  return (
    <div>
      <nav className="bg-black text-white p-3 flex gap-4">
        <Link to="/dashboard">Dashboard</Link>
        {user?.role === "ADMIN" && <Link to="/projects">Projects</Link>}
        <Link to="/tasks">Tasks</Link>
      </nav>
      <div className="p-4">{children}</div>
    </div>
  );
};

export default Layout;
