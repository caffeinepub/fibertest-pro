export function PassFailBadge({ passed }: { passed: boolean }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
        passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      {passed ? "PASS" : "FAIL"}
    </span>
  );
}

export function VFLResultBadge({ result }: { result: string }) {
  const styles: Record<string, string> = {
    pass: "bg-green-100 text-green-700",
    fault: "bg-red-100 text-red-700",
    bend: "bg-amber-100 text-amber-700",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${styles[result] ?? "bg-slate-100 text-slate-700"}`}
    >
      {result.toUpperCase()}
    </span>
  );
}
