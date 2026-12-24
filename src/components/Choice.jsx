/** Big buttons to tap instead of a dropdown. They are radio buttons underneath. */
export default function Choice({ label, name, value, options, onChange, className = "grid-cols-2" }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold">{label}</legend>
      <div className={`grid gap-2 ${className}`}>
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-[56px] cursor-pointer items-center gap-3 rounded border-2 border-line bg-white px-3 py-2 text-ink has-[:checked]:border-ink has-[:checked]:bg-amber has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-leather"
          >
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={onChange} className="sr-only" />
            {option.icon}
            <span className="leading-tight">
              <span className="block font-semibold">{option.label}</span>
              {option.hint && <span className="block text-sm">{option.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
