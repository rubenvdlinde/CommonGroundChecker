"use client";

import { useState, type ReactNode } from "react";

/**
 * A "Verified only" switch over two renderings of the same view: one with
 * every declared feature, one with only the verified ones.
 */
export default function VerifiedOnlyToggle({
  declared,
  verified,
  label = "Verified only",
  description,
}: {
  declared: ReactNode;
  verified: ReactNode;
  label?: string;
  description?: string;
}) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  return (
    <div className="space-y-4">
      <label className="flex min-h-[44px] items-center gap-2 text-sm text-gray-800 sm:min-h-0">
        <input
          type="checkbox"
          checked={verifiedOnly}
          onChange={(event) => setVerifiedOnly(event.target.checked)}
          className="h-4 w-4"
        />
        <span className="font-semibold">{label}</span>
        {description && <span className="text-gray-600">{description}</span>}
      </label>
      {verifiedOnly ? verified : declared}
    </div>
  );
}
