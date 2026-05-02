import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Layout from "../components/layout/Layout";
import Button from "../components/common/Button";
import api from "../services/api";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", description: "" });
  const [creating, setCreating] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/project/list");
      setProjects(res.data.projects || []);
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to load projects.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async () => {
    if (!newProject.name.trim()) {
      toast.error("Project name is required.");
      return;
    }

    setCreating(true);

    try {
      const res = await api.post("/project/create-project", newProject);
      setProjects((prev) => [res.data.project, ...prev]);
      setShowModal(false);
      setNewProject({ name: "", description: "" });
      toast.success("Project created successfully.");
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to create project.";
      toast.error(message);
    } finally {
      setCreating(false);
    }
  };

  const handleOpenModal = () => {
    setNewProject({ name: "", description: "" });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleChange = (e) => {
    setNewProject({ ...newProject, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return (
    <Layout>
      <div className={`flex flex-col gap-4 transition duration-300 ${showModal ? "blur-sm scale-[0.99]" : ""}`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold">Projects</h2>
          <Button onClick={handleOpenModal}>Add Project</Button>
        </div>

        {loading ? (
          <div className="text-slate-600">Loading projects...</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : projects.length === 0 ? (
          <div className="text-slate-600">No projects found.</div>
        ) : (
          projects.map((project) => (
            <div key={project._id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">{project.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">{project.description || "No description"}</p>
                </div>
                <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
                  {project.owner?.name || "Owner"}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
          <div className="absolute inset-0 bg-slate-950/20" />
          <div className="relative z-10 mx-4 w-full max-w-2xl overflow-hidden rounded-3xl border border-white/30 bg-white/95 p-6 shadow-2xl shadow-slate-900/20 backdrop-blur-xl">
            <div className="absolute left-1/2 top-0 h-1.5 w-24 -translate-x-1/2 rounded-full bg-linear-to-r from-slate-900 to-slate-400 opacity-80" />
            <div className="relative z-10 grid gap-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-3xl font-semibold text-slate-950">New Project</h3>
                  <p className="mt-2 max-w-2xl text-sm text-slate-600">
                    Create a standout project with a title and optional description.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-full border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-200"
                >
                  Close
                </button>
              </div>

              <div className="grid gap-4">
                <label className="block text-sm font-medium text-slate-900">
                  Project Name
                  <input
                    name="name"
                    value={newProject.name}
                    onChange={handleChange}
                    className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                    placeholder="Enter project name"
                  />
                </label>

                <label className="block text-sm font-medium text-slate-900">
                  Description
                  <textarea
                    name="description"
                    value={newProject.description}
                    onChange={handleChange}
                    rows={5}
                    className="mt-3 w-full resize-none rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-950 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                    placeholder="Describe the project (optional)"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <Button onClick={handleCreateProject} disabled={creating}>
                  {creating ? "Creating..." : "Create Project"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Projects;
