import type { Endorsement } from "@/lib/types";

interface EndorsementChipProps {
  endorsement: Endorsement;
  /** Lists the reasons under the chip when the component is not yet suitable, and the notes when it is */
  showReasons?: boolean;
}

export default function EndorsementChip({ endorsement, showReasons = false }: EndorsementChipProps) {
  if (endorsement.passed) {
    const passedChip = (
      <span className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border border-green-300 text-green-700 bg-green-50">
        Suitable for Common Ground
      </span>
    );
    const notes = endorsement.notes ?? [];
    if (!showReasons || notes.length === 0) return passedChip;
    return (
      <div className="flex flex-col items-center gap-1">
        {passedChip}
        <ul aria-label="Notes" className="list-disc pl-4 text-xs text-gray-600 space-y-0.5">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    );
  }

  const chip = (
    <span className="inline-flex text-xs font-semibold px-2 py-0.5 rounded-full border border-red-300 text-red-700 bg-red-50">
      Not yet suitable for Common Ground
    </span>
  );
  if (!showReasons || endorsement.reasons.length === 0) return chip;

  return (
    <div className="flex flex-col items-center gap-1">
      {chip}
      <ul aria-label="Why it is not yet suitable" className="list-disc pl-4 text-xs text-red-700 space-y-0.5">
        {endorsement.reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </div>
  );
}
