import { cn } from '../../utils/cn'

const colorMap = {
  green: 'bg-green-100 text-green-800 ring-green-600/20',
  red: 'bg-red-100 text-red-800 ring-red-600/20',
  blue: 'bg-primary-100 text-primary-800 ring-primary-600/20',
  amber: 'bg-accent-100 text-accent-800 ring-accent-600/20',
  gray: 'bg-gray-100 text-gray-800 ring-gray-600/20',
}

export default function Badge({ children, color = 'gray', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5',
        'text-xs font-semibold ring-1 ring-inset',
        colorMap[color],
        className
      )}
    >
      {children}
    </span>
  )
}
