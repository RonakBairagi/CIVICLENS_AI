/**
 * Pure Web/Node-compatible text insight extractor for plain-text civic notices.
 */
export function extractBasicTextInsights(textContent = '') {
  const dateRegex =
    /\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})\b/gi;
  const importantDates = [...new Set(textContent.match(dateRegex) || [])].slice(0, 6);

  const lines = textContent
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const requiredActions = lines
    .filter((l) =>
      /\b(submit|apply|visit|contact|pay|bring|verify|must|required|before|deadline|deposit)\b/i.test(
        l
      )
    )
    .slice(0, 5)
    .map((l) => l.slice(0, 220));

  const requiredDocumentsMentioned = lines
    .filter((l) =>
      /\b(certificate|card|proof|photo|receipt|deed|khatian|form|copy|id|document)\b/i.test(l)
    )
    .slice(0, 5)
    .map((l) => l.slice(0, 220));

  const glossary = [
    {
      term: 'Khatian / ROR',
      meaning: 'Official land Record of Rights showing ownership/plot history in West Bengal.',
    },
    {
      term: 'Mutation',
      meaning: 'Official process of updating property/land ownership records after transfer.',
    },
    {
      term: 'Grievance / AIN',
      meaning:
        'A system-generated complaint or Application Identification Number used to track status.',
    },
    {
      term: 'Ward / Borough',
      meaning: 'Local administrative division inside a municipal corporation (e.g., KMC Wards 1–144).',
    },
    {
      term: 'Empanelled Hospital',
      meaning: 'A hospital officially approved to provide cashless treatment under a health scheme.',
    },
  ];

  const difficultTermsExplained = glossary.filter((g) =>
    textContent.toLowerCase().includes(g.term.split(' ')[0].toLowerCase())
  );

  return {
    importantDates,
    requiredActions,
    requiredDocumentsMentioned,
    difficultTermsExplained,
    visiblyPresentFacts: lines
      .slice(0, 6)
      .map((l) => (l.length > 180 ? `${l.slice(0, 177)}…` : l)),
  };
}
