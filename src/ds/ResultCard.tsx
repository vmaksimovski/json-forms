interface ResultCardProps {
  data: unknown;
}

/** Shows the submitted payload — the JSON that would POST to the Python backend. */
export function ResultCard({ data }: ResultCardProps) {
  if (data == null) return null;
  return <pre className="ds-result">{JSON.stringify(data, null, 2)}</pre>;
}
