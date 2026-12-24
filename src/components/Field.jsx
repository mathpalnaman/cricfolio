import { cloneElement } from "react";

/** Label, input and error message. The input is passed as the child. */
export default function Field({ label, id, error, hint, children }) {
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {cloneElement(children, {
        id,
        name: id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": note ? `${id}-note` : undefined,
        className: `input ${error ? "!border-leather" : ""} ${children.props.className || ""}`,
      })}
      {note && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${error ? "font-medium text-leather" : "text-soft"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
