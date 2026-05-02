import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import api from "../services/api";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      setError("Please fill in both email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", form);
      const token = res.data?.token || res.data?.data?.token;
      if (!token) {
        throw new Error("No token returned from login.");
      }
      localStorage.setItem("token", token);
      toast.success("Logged in successfully.");
      navigate("/dashboard");
    } catch (err) {
      const message = err?.response?.data?.message || "Login failed. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-8 shadow-sm">
        <h2 className="text-3xl font-semibold text-slate-950 mb-6">Login</h2>
        <Input name="email" label="Email" onChange={handleChange} />
        <Input
          name="password"
          label="Password"
          type="password"
          onChange={handleChange}
        />
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </Button>
          <Link to="/signup" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
