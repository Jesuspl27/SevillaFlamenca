// Estado de lista vacía: título, texto y una acción opcional (por ejemplo, un botón o enlace).
export default function EmptyState({ title, text, action }) {
  return (
    <div className="mx-auto my-12 max-w-lg rounded-lg border-2 border-dashed border-oro bg-white/60 p-8 text-center">
      <h2 className="text-2xl font-bold text-granate">{title}</h2>
      {text && <p className="mt-2 text-tinta/70">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
