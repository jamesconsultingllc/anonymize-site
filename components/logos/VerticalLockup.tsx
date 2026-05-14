import { ShieldMark } from './ShieldMark';
import { Wordmark } from './Wordmark';

interface VerticalLockupProps {
  className?: string;
  variant?: 'default' | 'light';
}

export function VerticalLockup({ className = '', variant = 'default' }: VerticalLockupProps) {
  const wordmarkColor = variant === 'light' ? '#E8ECF1' : '#0B1B2B';

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <ShieldMark className="h-20 w-20" variant={variant} />
      <Wordmark color={wordmarkColor} />
    </div>
  );
}
