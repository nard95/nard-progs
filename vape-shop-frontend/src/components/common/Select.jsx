export const Select = ({ 
  label, 
  options = [], 
  error,
  className = '',
  ...props 
}) => {
  return (
    <div className={className}>
      {label && <label className="label">{label}</label>}
      <select 
        className={`input ${error ? 'border-red-500' : ''}`}
        {...props}
      >
        <option value="">Select...</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
};