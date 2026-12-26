export default function KpiCard({ label, value, valueClassName = 'text-[#F5F5F2]', sub, subClassName = 'text-[#8C929D]' }) {
  return (
    <div className="luxury-card rounded-2xl p-5 space-y-3">
      <span className="text-xs text-[#8C929D]">{label}</span>
      <div className={`font-mono-num text-2xl font-semibold ${valueClassName}`}>{value}</div>
      {sub && <div className={`text-[11px] ${subClassName}`}>{sub}</div>}
    </div>
  );
}
