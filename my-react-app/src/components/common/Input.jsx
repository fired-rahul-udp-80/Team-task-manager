const Input = ({ label, ...props }) => {
  return (
    <div className="mb-4">
      <label className="block mb-2 text-sm font-medium text-slate-900">{label}</label>
      <input
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
        {...props}
      />
    </div>
  );
};

export default Input;
