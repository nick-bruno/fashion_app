import type { ValuationStatus } from '../hooks/useValuation';

const MESSAGES: Record<string, string> = {
  analyzing: 'Analyzing your clothing item with AI...',
  searching: 'Searching marketplaces for comparables...',
};

interface Props {
  status: ValuationStatus;
}

export default function LoadingSpinner({ status }: Props) {
  const message = MESSAGES[status];
  if (!message) return null;

  return (
    <div className="flex flex-col items-center gap-3 py-8">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
      <p className="text-sm text-gray-600">{message}</p>
    </div>
  );
}
