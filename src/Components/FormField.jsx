// A label + input (or textarea) + error message, used in many forms.
//
// Props:
//   label  - text shown above the input
//   error  - error message (shown in red when not empty)
//   as     - "input" (default) or "textarea"
//   ...inputProps - the REST operator collects every other prop
//                   (value, onChange, placeholder, type...) and passes it
//                   straight to the <input>.
function FormField({ id, label, error, as = "input", className = "field", inputClassName = "", ...inputProps }) {
  const InputTag = as; // "input" or "textarea"
  const errorId = `${id}-error`;

  return (
    <div className={className}>
      <label htmlFor={id}>{label}</label>
      <InputTag
        id={id}
        className={`${inputClassName} ${error ? "is-invalid" : ""}`.trim()}
        aria-invalid={error ? "true" : "false"}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;
