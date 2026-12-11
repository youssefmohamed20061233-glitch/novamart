import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 'md', label = '' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-7 w-7',
    lg: 'h-10 w-10',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-2.5 text-slate-500" role="status">
      <Loader2 className={`${sizes[size] || sizes.md} animate-spin text-indigo-600`} aria-hidden="true" />
      {label && <p className="text-sm font-medium">{label}</p>}
    </div>
  );
}
