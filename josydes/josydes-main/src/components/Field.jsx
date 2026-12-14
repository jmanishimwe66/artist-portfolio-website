export default function Field({ id, label, error, hint, children }) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <div className="field-hint" id={id + '-hint'}>{hint}</div>}
      {error && <div className="field-error" id={id + '-err'} role="alert">{error}</div>}
    </div>
  );
}
