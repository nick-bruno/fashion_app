interface Props {
  category: string;
  brand: string;
  condition: string;
  onCategoryChange: (v: string) => void;
  onBrandChange: (v: string) => void;
  onConditionChange: (v: string) => void;
  disabled?: boolean;
}

const CATEGORIES = [
  { value: '', label: 'Auto-detect' },
  { value: 'tops', label: 'Tops' },
  { value: 'bottoms', label: 'Bottoms' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'footwear', label: 'Footwear' },
  { value: 'accessories', label: 'Accessories' },
  { value: 'undergarments', label: 'Undergarments' },
];

const CONDITIONS = [
  { value: '', label: 'Auto-detect' },
  { value: 'new', label: 'New with tags' },
  { value: 'excellent', label: 'Excellent' },
  { value: 'very_good', label: 'Very Good' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
  { value: 'acceptable', label: 'Acceptable' },
];

const selectClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50';
const inputClass = selectClass;

export default function ClothingForm({
  category, brand, condition,
  onCategoryChange, onBrandChange, onConditionChange,
  disabled,
}: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <select
          className={selectClass}
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          disabled={disabled}
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
        <input
          className={inputClass}
          type="text"
          placeholder="Auto-detect"
          value={brand}
          onChange={(e) => onBrandChange(e.target.value)}
          disabled={disabled}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
        <select
          className={selectClass}
          value={condition}
          onChange={(e) => onConditionChange(e.target.value)}
          disabled={disabled}
        >
          {CONDITIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
