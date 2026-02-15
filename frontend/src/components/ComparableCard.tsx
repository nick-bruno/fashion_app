import type { ComparableItem } from '../types/valuation';

interface Props {
  item: ComparableItem;
}

const SOURCE_LABELS: Record<string, string> = {
  ebay: 'eBay',
  google_shopping: 'Google',
};

export default function ComparableCard({ item }: Props) {
  return (
    <a
      href={item.url || undefined}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 rounded-lg border border-gray-200 p-3 hover:bg-gray-50 transition-colors"
    >
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.title}
          className="h-16 w-16 rounded-md object-cover shrink-0 bg-gray-100"
        />
      ) : (
        <div className="h-16 w-16 rounded-md bg-gray-100 shrink-0 flex items-center justify-center text-gray-400 text-xs">
          No img
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-900 truncate">{item.title}</p>
        <div className="mt-1 flex items-center gap-2 text-sm">
          <span className="font-semibold text-blue-600">${item.price.toFixed(2)}</span>
          {item.condition && (
            <span className="text-gray-500">{item.condition}</span>
          )}
          <span className="ml-auto text-xs text-gray-400">
            {SOURCE_LABELS[item.source] ?? item.source}
          </span>
        </div>
        {item.url && (
          <p className="mt-1 text-xs text-blue-500 hover:text-blue-700 underline">
            View Listing &rarr;
          </p>
        )}
      </div>
    </a>
  );
}
