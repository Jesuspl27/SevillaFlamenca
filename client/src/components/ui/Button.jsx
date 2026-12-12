// Botón reutilizable. `buttonClasses` se exporta para dar el mismo aspecto a un <Link>.
const BASE =
  'inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS = {
  primary: 'bg-flamenco text-crema hover:bg-granate',
  secondary: 'border-2 border-flamenco text-flamenco hover:bg-flamenco hover:text-crema',
  ghost: 'text-tinta hover:bg-tinta/10',
  danger: 'bg-tinta text-crema hover:bg-granate',
};

export const buttonClasses = (variant = 'primary', extra = '') =>
  `${BASE} ${VARIANTS[variant] ?? VARIANTS.primary} ${extra}`.trim();

export default function Button({ variant = 'primary', loading = false, className = '', children, disabled, ...props }) {
  return (
    <button
      type="button"
      className={buttonClasses(variant, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
