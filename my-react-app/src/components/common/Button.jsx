const Button = ({ children, onClick, type = "primary" }) => {
  const styles = {
    primary: "bg-black text-white hover:bg-slate-800",
    secondary: "bg-white text-black border border-black hover:bg-slate-100"
  };

  return (
    <button
      className={`px-5 py-3 rounded-lg font-medium transition ${styles[type]}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default Button;
