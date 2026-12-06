export function Loader({ label = 'Loading ADKart...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-3">
      <div className="w-9 h-9 rounded-full border-4 border-slate-200 border-t-adkart-orange animate-spin" />
      <p className="text-sm text-adkart-muted font-medium">{label}</p>
    </div>
  );
}
