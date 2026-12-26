import { useMoney } from '../context/useMoney';

export default function Toast() {
  const { toast } = useMoney();

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 luxury-card border-[#D6B879]/50 px-5 py-3.5 rounded-2xl text-xs text-[#F5F5F2] shadow-2xl">
      {toast}
    </div>
  );
}
