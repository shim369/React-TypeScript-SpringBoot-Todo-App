import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  icon: ReactNode;
  error?: string;
  onChange: (value: string) => void;
}

export default function Field({ label, icon, error, onChange, ...input }: Props) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={error ? 'input bad' : 'input'}>
        {icon}
        <input
          {...input}
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {error && <div className="err" id={`${id}-error`}>{error}</div>}
    </div>
  );
}
