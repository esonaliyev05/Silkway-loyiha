/** Sarlavhali maydon: <Field label="Narx"><input /></Field> */
const Field = ({ label, className = '', children }) => (
  <label className={`block space-y-1 ${className}`}>
    <span className="font-bold text-slate-700">{label}</span>
    {children}
  </label>
);

export default Field;
