// Component to display FCM Token (for testing/debugging)
import React, { useState } from 'react';
import { Copy, CheckCircle } from 'lucide-react';

interface FCMTokenDisplayProps {
  token: string | null;
}

export const FCMTokenDisplay: React.FC<FCMTokenDisplayProps> = ({ token }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (token) {
      navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!token) return null;

  return (
    <div className="bg-dark-card border border-dark-border rounded-3xl p-6 mt-6">
      <h3 className="text-primary font-bold mb-4 flex items-center gap-2">
        <span className="w-2 h-2 bg-lime rounded-full animate-pulse"></span>
        Firebase Connected
      </h3>
      <div className="bg-surfaceLight border border-dark-border rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted mb-2 font-medium uppercase tracking-wide">FCM Token</p>
            <p className="text-xs text-primary font-mono break-all leading-relaxed">
              {token.substring(0, 40)}...
            </p>
          </div>
          <button
            onClick={handleCopy}
            className="flex-shrink-0 p-2 rounded-xl bg-surface hover:bg-lime/10 hover:text-lime transition-all active:scale-90 border border-dark-border"
            aria-label="Copy token"
          >
            {copied ? (
              <CheckCircle size={16} className="text-lime" />
            ) : (
              <Copy size={16} />
            )}
          </button>
        </div>
        <p className="text-xs text-muted mt-3 italic">
          Use this token to send test notifications from Firebase Console
        </p>
      </div>
    </div>
  );
};
