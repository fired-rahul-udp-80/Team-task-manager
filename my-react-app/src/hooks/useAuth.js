import { useState } from "react";
import api from "../services/api";

export const useAuth = () => {
  const [user, setUser] = useState(null);

  const login = async (data) => {
    const res = await api.post("/auth/login", data);
    setUser(res.data);
  };

  return { user, login };
};
