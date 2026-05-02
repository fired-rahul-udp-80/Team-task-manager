import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import api from "../services/api";

const Signup = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "MEMBER" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleToggleRole = () => {
    setForm({
      ...form,
      role: form.role === "ADMIN" ? "MEMBER" : "ADMIN"
    });
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password || !form.role) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/signup", form);
      const data = res.data;
      if (!data?.success) {
        throw new Error(data?.message || "Signup failed. Please try again.");
      }

      toast.success(data?.message || "Signup successful! Please log in.");
      navigate("/");
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Signup failed. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-8 shadow-sm">
        <h2 className="text-3xl font-semibold text-slate-950 mb-6">Create Account</h2>
         <div className="mb-4">
          <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="text-sm font-medium text-slate-900">Role: {form.role}</span>
            <button
              type="button"
              onClick={handleToggleRole}
              className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-900 transition hover:bg-slate-100"
            >
              Switch to {form.role === "ADMIN" ? "Member" : "Admin"}
            </button>
          </div>
        </div>
        <Input name="name" label="Name" onChange={handleChange} />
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
            {loading ? "Signing up..." : "Sign Up"}
          </Button>
          <a href="/" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Already have an account?
          </a>
        </div>
      </div>
    </div>
  );
};

export default Signup;
