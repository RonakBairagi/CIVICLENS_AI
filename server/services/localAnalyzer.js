import { searchSources } from '../data/sources.js';

/**
 * Transparent Action Readiness Indicator (explicit checklist, NOT a success prediction).
 */
export function computeActionReadiness({
  description = '',
  location = '',
  detectedCategory = 'general',
  intent = 'civic_complaint',
  matchedSources = [],
  hasAttachment = false,
  missingInformation = [],
}) {
  const isComplaint = intent === 'civic_complaint';
  const descLen = description.trim().length;
  const hasLoc = location.trim().length >= 3;
  const hasSource = matchedSources.length > 0;
  const isSpecificCategory = detectedCategory !== 'general';

  const criteria = [
    {
      id: 'description_clarity',
      label: 'Clear problem or question description',
      met: descLen >= 25,
      note: descLen >= 25 ? 'Sufficient detail provided to summarize your request.' : 'Add a few more details about what happened and what you need.',
    },
    {
      id: 'category_clarity',
      label: 'Issue category identified',
      met: isSpecificCategory,
      note: isSpecificCategory ? `Categorized under "${detectedCategory}".` : 'Specify whether this is a road, sanitation, service, or scheme enquiry.',
    },
    {
      id: 'location_scope',
      label: isComplaint ? 'Location or ward provided' : 'State/jurisdiction specified',
      met: hasLoc,
      note: hasLoc
        ? `Using provided location: ${location.trim()}.`
        : isComplaint
          ? 'Adding street, landmark, sector/ward helps route to the right authority (KMC vs NDITA vs BMC).'
          : 'Confirming your city/state ensures applicable official portals are matched.',
    },
    {
      id: 'verified_source',
      label: 'Matched verified official source',
      met: hasSource,
      note: hasSource
        ? `${matchedSources.length} verified official source(s) matched from our curated registry.`
        : 'No exact source found in our curated MVP registry — verify on wb.gov.in or india.gov.in.',
    },
    {
      id: 'supporting_evidence',
      label: isComplaint ? 'Photo or supporting notice attached (optional)' : 'Notice/document attached (optional)',
      met: hasAttachment,
      note: hasAttachment
        ? 'Attachment included for reference (review extracted facts carefully).'
        : 'Optional, but a clear photograph or notice helps you write an accurate draft.',
      optional: true,
    },
  ];

  const required = criteria.filter((c) => !c.optional);
  const metRequired = required.filter((c) => c.met).length;
  const score = Math.round((metRequired / required.length) * 100);

  let level = 'needs_info';
  let label = 'Needs More Information';
  if (metRequired === required.length && missingInformation.length <= 2) {
    level = 'ready';
    label = 'Ready to Prepare Draft';
  } else if (metRequired >= 2) {
    level = 'partial';
    label = 'Partially Ready';
  }

  return {
    level,
    label,
    score,
    metCount: metRequired,
    totalRequired: required.length,
    criteria,
    disclaimer:
      'Based strictly on checklist completeness and source availability — NOT a prediction of government approval or complaint outcome.',
  };
}

function detectCategoryAndIntent(text, requestedCategory = 'auto') {
  const t = text.toLowerCase();

  const rules = [
    {
      category: 'roads',
      intent: 'civic_complaint',
      keywords: [
        'road', 'pothole', 'footpath', 'pavement', 'broken road', 'damaged road', 'crater',
        'asphalt', 'manhole cover', 'speed breaker',
        'রাস্তা', 'ভাঙা', 'গর্ত', 'ফুটপাত', 'सड़क', 'गड्ढा', 'टूटी सड़क', 'फुटपाथ',
      ],
    },
    {
      category: 'drainage',
      intent: 'civic_complaint',
      keywords: [
        'drain', 'drainage', 'waterlogging', 'waterlog', 'flood', 'sewer', 'sewerage',
        'clogged', 'overflow', 'stagnant water', 'gutter',
        'জল জমা', 'নর্দমা', 'ড্রেন', 'জলাবদ্ধতা', 'जलजमाव', 'नाली', 'सीवर', 'जलभराव',
      ],
    },
    {
      category: 'waste',
      intent: 'civic_complaint',
      keywords: [
        'garbage', 'waste', 'trash', 'rubbish', 'dump', 'sanitation', 'sweeping',
        'dustbin', 'dirty', 'smell', 'litter',
        'আবর্জনা', 'ময়লা', 'নোংরা', 'ডাস্টবিন', 'कचरा', 'कूड़ा', 'गंदगी', 'सफाई',
      ],
    },
    {
      category: 'streetlights',
      intent: 'civic_complaint',
      keywords: [
        'streetlight', 'street light', 'lamp post', 'dark street', 'light not working',
        'broken light', 'electric pole', 'no light',
        'স্ট্রিট লাইট', 'রাস্তার আলো', 'অন্ধকার', 'स्ट्रीट लाइट', 'बत्ती', 'अंधेरा',
      ],
    },
    {
      category: 'schemes',
      intent: 'scheme_discovery',
      keywords: [
        'scheme', 'yojana', 'prakalpa', 'lakshmir bhandar', 'laxmir bhandar', 'kanyashree',
        'swasthya sathi', 'student credit card', 'wbscc', 'scholarship', 'pension',
        'subsidy', 'benefit', 'eligibility', 'eligible', 'financial assistance', 'grant',
        'myscheme', 'duare sarkar', 'health card', 'education loan',
        'প্রকল্প', 'যোজনা', 'লক্ষ্মীর ভাণ্ডার', 'কন্যাশ্রী', 'স্বাস্থ্য সাথী', 'স্টুডেন্ট ক্রেডিট কার্ড',
        'বৃত্তি', 'যোগ্যতা', 'योजना', 'पात्रता', 'लक्ष्मी भंडार', 'कन्याश्री', 'स्वास्थ्य साथी',
        'छात्रवृत्ति', 'सब्सिडी',
      ],
    },
    {
      category: 'documentation',
      intent: 'service_navigation',
      keywords: [
        'certificate', 'domicile', 'income certificate', 'birth certificate', 'death certificate',
        'caste certificate', 'mutation', 'khatian', 'land record', 'banglarbhumi', 'plot',
        'notice', 'application', 'apply', 'documents required', 'rti', 'right to information',
        'e-district', 'edistrict', 'form', 'permit', 'license',
        'শংসাপত্র', 'নথি', 'আবেদন', 'খতিয়ান', 'জমি', 'বিজ্ঞপ্তি', 'আরটিআই',
        'प्रमाण पत्र', 'दस्तावेज', 'आवेदन', 'भूमि', 'खतियान', 'सूचना का अधिकार', 'आरटीआई',
      ],
    },
    {
      category: 'services',
      intent: 'service_navigation',
      keywords: [
        'electricity', 'power cut', 'wbsedcl', 'bill', 'meter', 'new connection', 'umang',
        'portal', 'track status', 'where to apply', 'how to file', 'which department',
        'office', 'helpline', 'contact', 'service', 'grievance portal', 'cmo', 'cpgrams',
        'বিদ্যুৎ', 'পরিষেবা', 'কোন দপ্তর', 'কোথায়', 'बिजली', 'सेवा', 'किस विभाग', 'कहां',
      ],
    },
  ];

  // Respect explicit user category selection if not auto
  if (requestedCategory && requestedCategory !== 'auto') {
    const matchedRule = rules.find((r) => r.category === requestedCategory);
    return {
      category: requestedCategory,
      intent:
        requestedCategory === 'schemes'
          ? 'scheme_discovery'
          : requestedCategory === 'documentation' || requestedCategory === 'services'
            ? 'service_navigation'
            : requestedCategory === 'general'
              ? 'general_info'
              : matchedRule?.intent || 'civic_complaint',
    };
  }

  let best = { category: 'general', intent: 'general_info', hits: 0 };
  for (const rule of rules) {
    let hits = 0;
    for (const kw of rule.keywords) {
      if (t.includes(kw)) hits += 1;
    }
    if (hits > best.hits) {
      best = { category: rule.category, intent: rule.intent, hits };
    }
  }

  // Refine intent for question-style infrastructure queries
  if (
    best.intent === 'general_info' &&
    (t.includes('complain') || t.includes('report') || t.includes('problem') || t.includes('broken'))
  ) {
    best.intent = 'civic_complaint';
  }
  if (
    best.category === 'general' &&
    (t.includes('how to') || t.includes('where can') || t.includes('which office') || t.includes('কিভাবে') || t.includes('कैसे'))
  ) {
    best.intent = 'service_navigation';
  }

  return { category: best.category, intent: best.intent };
}

const LABELS = {
  en: {
    localModeNotice:
      'Generated using CivicLens AI’s verified local rule-based engine (live Gemini API key not configured or unavailable). Guidance is grounded strictly in our curated official source registry.',
    aiDisclaimer:
      'CivicLens AI helps organize civic information and prepare drafts. It is NOT a government agency, does NOT submit complaints automatically, and its explanations are not legally authoritative.',
    noSourceWarning:
      'No matching official source was found in our curated Kolkata/West Bengal MVP registry for this exact query. Do not rely on unofficial agents or unverified phone numbers — search via wb.gov.in or india.gov.in.',
    departmentFallback: 'Responsible local municipal body or relevant state/central department (verify exact jurisdiction)',
    summaryPrefix: {
      roads: 'Road or footpath damage / pothole repair issue requiring local municipal attention.',
      waste: 'Waste collection, garbage dumping, or sanitation service issue.',
      drainage: 'Drainage blockage, sewerage, or waterlogging civic issue.',
      streetlights: 'Street lighting or public-facility electrical outage issue.',
      schemes: 'Information discovery request regarding government welfare schemes and eligibility.',
      documentation: 'Guidance request on official documents, certificates, notices, or applications.',
      services: 'Public-service navigation request to locate the correct official portal or department.',
      general: 'General civic information query requiring verification against an official source.',
    },
  },
  hi: {
    localModeNotice:
      'यह उत्तर CivicLens AI के सत्यापित स्थानीय नियम-आधारित इंजन द्वारा तैयार किया गया है (लाइव Gemini API कुंजी कॉन्फ़िगर नहीं है या अनुपलब्ध है)। जानकारी केवल हमारे क्यूरेटेड आधिकारिक स्रोत रजिस्ट्री पर आधारित है।',
    aiDisclaimer:
      'CivicLens AI नागरिक जानकारी को समझने और ड्राफ्ट तैयार करने में मदद करता है। यह कोई सरकारी संस्था नहीं है, शिकायत स्वतः जमा नहीं करता, और यह कानूनी सलाह नहीं है।',
    noSourceWarning:
      'इस प्रश्न के लिए हमारे क्यूरेटेड कोलकाता/पश्चिम बंगाल MVP रजिस्ट्री में कोई सटीक आधिकारिक स्रोत नहीं मिला। कृपया wb.gov.in या india.gov.in पर सीधे सत्यापित करें।',
    departmentFallback: 'संबंधित स्थानीय नगर निकाय या राज्य/केंद्र विभाग (सटीक क्षेत्राधिकार सत्यापित करें)',
    summaryPrefix: {
      roads: 'सड़क या फुटपाथ क्षति / गड्ढों की मरम्मत से संबंधित स्थानीय नागरिक समस्या।',
      waste: 'कचरा संग्रह, सफाई या स्वच्छता सेवा से जुड़ी समस्या।',
      drainage: 'नाली जाम, सीवर या जलजमाव से संबंधित समस्या।',
      streetlights: 'स्ट्रीट लाइट या सार्वजनिक प्रकाश व्यवस्था की खराबी।',
      schemes: 'सरकारी कल्याण योजनाओं और पात्रता से संबंधित जानकारी खोज।',
      documentation: 'सरकारी दस्तावेज़, प्रमाण पत्र, नोटिस या आवेदन से संबंधित मार्गदर्शन।',
      services: 'सही सरकारी पोर्टल या विभाग खोजने के लिए नागरिक सेवा मार्गदर्शन।',
      general: 'सामान्य नागरिक जानकारी प्रश्न जिसे आधिकारिक स्रोत से सत्यापित किया जाना चाहिए।',
    },
  },
  bn: {
    localModeNotice:
      'এই ফলাফলটি CivicLens AI-এর যাচাইকৃত স্থানীয় নিয়ম-ভিত্তিক ইঞ্জিন দ্বারা তৈরি (লাইভ Gemini API কী সেট করা নেই বা অনুপলব্ধ)। তথ্য শুধুমাত্র আমাদের কিউরেটেড অফিসিয়াল সোর্স রেজিস্ট্রি থেকে নেওয়া হয়েছে।',
    aiDisclaimer:
      'CivicLens AI নাগরিক তথ্য বুঝতে এবং খসড়া তৈরি করতে সহায়তা করে। এটি কোনো সরকারি সংস্থা নয়, স্বয়ংক্রিয়ভাবে অভিযোগ জমা দেয় না এবং এর ব্যাখ্যা আইনগতভাবে চূড়ান্ত নয়।',
    noSourceWarning:
      'এই নির্দিষ্ট প্রশ্নের জন্য আমাদের কিউরেটেড কলকাতা/পশ্চিমবঙ্গ MVP রেজিস্ট্রিতে কোনো মিলযুক্ত অফিসিয়াল সোর্স পাওয়া যায়নি। অনুগ্রহ করে wb.gov.in বা india.gov.in-এ সরাসরি যাচাই করুন।',
    departmentFallback: 'সংশ্লিষ্ট স্থানীয় পুরসভা বা রাজ্য/কেন্দ্রীয় দপ্তর (সঠিক এলাকা যাচাই করুন)',
    summaryPrefix: {
      roads: 'ভাঙা রাস্তা, গর্ত বা ফুটপাত মেরামত সংক্রান্ত স্থানীয় নাগরিক সমস্যা।',
      waste: 'আবর্জনা সংগ্রহ, পরিচ্ছন্নতা বা স্যানিটেশন সংক্রান্ত সমস্যা।',
      drainage: 'নর্দমা জ্যাম, স্যুয়ারেজ বা জল জমা সংক্রান্ত সমস্যা।',
      streetlights: 'স্ট্রিট লাইট বা রাস্তার আলো খারাপ থাকার সমস্যা।',
      schemes: 'সরকারি প্রকল্প ও যোগ্যতা সম্পর্কে তথ্য অনুসন্ধান।',
      documentation: 'সরকারি নথি, শংসাপত্র, নোটিশ বা আবেদন সংক্রান্ত নির্দেশিকা।',
      services: 'সঠিক সরকারি পোর্টাল বা দপ্তর খুঁজে পাওয়ার নাগরিক সেবা নির্দেশিকা।',
      general: 'সাধারণ নাগরিক তথ্য প্রশ্ন — অফিসিয়াল সোর্স থেকে যাচাই করা প্রয়োজন।',
    },
  },
};

export function runLocalAnalysis({
  description,
  category = 'auto',
  location = '',
  language = 'en',
  hasAttachment = false,
  attachmentSummary = '',
}) {
  const lang = LABELS[language] ? language : 'en';
  const t = LABELS[lang];

  const { category: detectedCategory, intent } = detectCategoryAndIntent(description, category);
  const combinedQuery = `${description} ${attachmentSummary}`.trim();

  const matchedSources = searchSources({
    query: combinedQuery,
    category: detectedCategory,
    location,
    limit: 4,
  });

  const primarySource = matchedSources[0] || null;
  const isVague = description.trim().length < 25;

  const userProvidedFacts = [`Request entered: "${description.trim().slice(0, 180)}${description.trim().length > 180 ? '…' : ''}"`];
  if (location.trim()) userProvidedFacts.push(`Provided location: ${location.trim()}`);
  if (category && category !== 'auto') userProvidedFacts.push(`Selected category: ${category}`);
  if (hasAttachment) userProvidedFacts.push('User attached a supporting image or document for reference.');
  if (attachmentSummary.trim()) userProvidedFacts.push(`Attachment note: ${attachmentSummary.trim().slice(0, 180)}`);

  const missingInformation = [];
  const clarifyingQuestions = [];

  if (intent === 'civic_complaint') {
    if (!location.trim()) {
      missingInformation.push(
        lang === 'bn'
          ? 'সঠিক এলাকা, রাস্তার নাম, ল্যান্ডমার্ক বা ওয়ার্ড/সেক্টর নম্বর দেওয়া হয়নি।'
          : lang === 'hi'
            ? 'सटीक स्थान, सड़क का नाम, लैंडमार्क या वार्ड/सेक्टर नंबर नहीं दिया गया है।'
            : 'Exact street name, landmark, and ward/sector number are not specified (needed to distinguish KMC vs NDITA vs BMC).'
      );
      clarifyingQuestions.push(
        lang === 'bn'
          ? 'সমস্যাটি ঠিক কোন রাস্তা, ল্যান্ডমার্ক বা ওয়ার্ড/সেক্টরে?'
          : lang === 'hi'
            ? 'यह समस्या ठीक किस सड़क, लैंडमार्क या वार्ड/सेक्टर में है?'
            : 'Which exact street, landmark, or ward/sector is affected?'
      );
    }
    if (!/\b(\d{1,2}[\/-]\d{1,2}|today|yesterday|week|month|days?|since|গতকাল|আজ|सप्ताह|आज|कल)\b/i.test(description)) {
      missingInformation.push(
        lang === 'bn'
          ? 'সমস্যাটি কবে থেকে শুরু হয়েছে তা উল্লেখ নেই।'
          : lang === 'hi'
            ? 'यह समस्या कब से है, यह जानकारी नहीं दी गई है।'
            : 'Approximate date or duration since the issue began is not included.'
      );
    }
    if (!hasAttachment) {
      missingInformation.push(
        lang === 'bn'
          ? 'সমর্থনকারী ছবি বা নথি সংযুক্ত করা হয়নি (ঐচ্ছিক তবে কার্যকর)।'
          : lang === 'hi'
            ? 'सहायक फ़ोटो या दस्तावेज़ संलग्न नहीं किया गया है (वैकल्पिक पर उपयोगी)।'
            : 'No supporting photograph attached (optional, but helpful for municipal WhatsApp/portal complaints).'
      );
    }
  } else if (intent === 'scheme_discovery') {
    if (!location.trim()) {
      missingInformation.push(
        lang === 'bn'
          ? 'আপনার রাজ্য/জেলা নিশ্চিত নয় (কলকাতা ও পশ্চিমবঙ্গের প্রকল্প দেখানো হয়েছে)।'
          : lang === 'hi'
            ? 'आपका राज्य/जिला स्पष्ट नहीं है (कोलकाता व पश्चिम बंगाल की योजनाएँ दिखाई गई हैं)।'
            : 'Your state/district is not confirmed (results prioritize West Bengal and national schemes).'
      );
    }
    clarifyingQuestions.push(
      lang === 'bn'
        ? 'আপনি কি কোনো নির্দিষ্ট প্রকল্পের নাম খুঁজছেন, নাকি আপনার বয়স/শিক্ষা/পরিবার অনুযায়ী বিকল্প জানতে চান?'
        : lang === 'hi'
          ? 'क्या आप किसी विशेष योजना के बारे में पूछ रहे हैं या अपनी स्थिति के अनुसार विकल्प जानना चाहते हैं?'
          : 'Are you looking for a specific scheme by name, or checking options relevant to a student, family, or woman head of household?'
    );
  } else {
    if (!location.trim()) {
      missingInformation.push(
        lang === 'bn'
          ? 'অবস্থান উল্লেখ নেই — সঠিক দপ্তর নিশ্চিত করতে শহর/রাজ্য জানান।'
          : lang === 'hi'
            ? 'स्थान नहीं दिया गया है — सही विभाग जानने के लिए शहर/राज्य बताएं।'
            : 'Jurisdiction (city/state) not specified — required to confirm whether a municipal, state, or central office handles this.'
      );
    }
  }

  if (isVague) {
    clarifyingQuestions.unshift(
      lang === 'bn'
        ? 'আপনার সমস্যা বা প্রশ্নের আরও ২–৩টি বিবরণ দিন (কী হয়েছে এবং আপনি কী সমাধান চান)।'
        : lang === 'hi'
          ? 'कृपया थोड़ा और विवरण दें — समस्या क्या है और आप क्या सहायता चाहते हैं।'
          : 'Could you share a brief detail on what specifically happened and what outcome you need?'
    );
  }

  const likelyDepartment = primarySource
    ? `${primarySource.issuingOrganization} — ${primarySource.jurisdictionLabel}`
    : t.departmentFallback;

  const summary = t.summaryPrefix[detectedCategory] || t.summaryPrefix.general;

  let plainLanguageExplanation = '';
  if (intent === 'civic_complaint') {
    plainLanguageExplanation = primarySource
      ? `Your description points to a local civic issue under "${detectedCategory}". Based on our verified source registry, the most likely responsible authority is ${primarySource.issuingOrganization} (${primarySource.jurisdictionLabel}). Note that in Greater Kolkata, jurisdiction matters: KMC wards use Grievance KMC 2.0, Salt Lake Sector V is handled by NDITA, and residential Salt Lake (Sectors I–III) falls under Bidhannagar Municipal Corporation (BMC). Review the official channel below and prepare your complaint draft with exact location details.`
      : `Your description sounds like a civic complaint under "${detectedCategory}". However, we could not confirm an exact responsible portal from our curated MVP registry for your specified query or location. Please provide your city/ward or verify your local municipal portal through the official state gateway.`;
  } else if (intent === 'scheme_discovery') {
    plainLanguageExplanation = primarySource
      ? `You appear to be researching a public welfare scheme. We matched ${primarySource.title} (${primarySource.issuingOrganization}) from our verified source registry. CivicLens AI summarizes publicly available portal descriptions only — it cannot verify your personal eligibility, benefit amount, or deadline. Always read the official scheme page and avoid sharing OTPs or bank PINs with intermediaries.`
      : `You are asking about a government scheme, which requires checking official eligibility criteria directly on government portals such as myScheme (myscheme.gov.in) for India-wide discovery or wb.gov.in for West Bengal programmes.`;
  } else if (intent === 'service_navigation') {
    plainLanguageExplanation = primarySource
      ? `We mapped your service/documentation request to ${primarySource.title} (${primarySource.issuingOrganization}). Check the exact application steps, fees, and document checklist inside the official portal link below before submitting or visiting an office.`
      : `We could not match a specific department portal in our curated MVP registry for this exact request. Start with the official West Bengal state portal (wb.gov.in) or national UMANG gateway (web.umang.gov.in) to find the authoritative office.`;
  } else {
    plainLanguageExplanation = primarySource
      ? `We matched ${primarySource.title} as the closest verified reference in our registry. Review the source scope and limitations below to confirm it applies to your specific situation.`
      : `Your question is broad or outside our curated MVP registry. Adding a specific scheme name, document type, or Kolkata/West Bengal locality helps us match the right official portal.`;
  }

  const actionPlan = [];
  if (intent === 'civic_complaint') {
    actionPlan.push(
      {
        step: lang === 'bn' ? 'সঠিক এলাকার কর্তৃপক্ষ নিশ্চিত করুন' : lang === 'hi' ? 'सही क्षेत्राधिकार की पुष्टि करें' : 'Confirm the correct civic authority for your exact location',
        detail: primarySource
          ? `Verify your spot falls inside ${primarySource.jurisdictionLabel} before filing with ${primarySource.issuingOrganization}.`
          : 'Check whether your area is under KMC, NDITA (Sector V), BMC (Salt Lake), or another municipality.',
      },
      {
        step: lang === 'bn' ? 'প্রয়োজনীয় তথ্য ও প্রমাণ প্রস্তুত করুন' : lang === 'hi' ? 'आवश्यक विवरण और प्रमाण जुटाएं' : 'Gather location details and optional evidence',
        detail: 'Note the exact street name, nearest landmark, ward/block number, and a clear photograph if safe to capture.',
      },
      {
        step: lang === 'bn' ? 'খসড়া অভিযোগ তৈরি ও সম্পাদনা করুন' : lang === 'hi' ? 'शिकायत का ड्राफ्ट तैयार व संपादित करें' : 'Generate and edit your structured complaint draft',
        detail: 'Use CivicLens AI’s Draft Generator to replace all [PLACEHOLDER] fields with accurate personal facts before copying.',
      },
      {
        step: lang === 'bn' ? 'অফিসিয়াল চ্যানেলে জমা দিন এবং রেফারেন্স নম্বর রাখুন' : lang === 'hi' ? 'आधिकारिक चैनल पर जमा करें और रेफरेंस नंबर सुरक्षित रखें' : 'Submit via the verified official channel & save the reference ID',
        detail: primarySource?.channels?.[0]
          ? `Submit directly via ${primarySource.channels[0].label}: ${primarySource.channels[0].value}. CivicLens AI does not submit complaints automatically.`
          : 'Submit only through the verified official municipal portal or helpline, and screenshot your complaint reference number.',
      }
    );
  } else if (intent === 'scheme_discovery') {
    actionPlan.push(
      {
        step: 'Open the verified official scheme portal',
        detail: primarySource
          ? `Visit ${primarySource.url} directly (do not rely on unofficial blog links or intermediaries).`
          : 'Search on https://www.myscheme.gov.in/ filtering by State = West Bengal (or your state).',
      },
      {
        step: 'Verify current eligibility rules & official deadlines',
        detail: 'Check age, residency, income, and course/family criteria listed in the official government notification.',
      },
      {
        step: 'Prepare the official document checklist',
        detail: 'Only collect documents explicitly requested by the official portal or Duare Sarkar camp notice.',
      },
      {
        step: 'Prepare an enquiry or application cover note if needed',
        detail: 'Generate an editable enquiry message or checklist in the Draft Generator to take to your institution or local camp.',
      }
    );
  } else {
    actionPlan.push(
      {
        step: 'Check the matched official portal',
        detail: primarySource
          ? `Review ${primarySource.title} at ${primarySource.url} to confirm this is the right office.`
          : 'Consult official state directory (wb.gov.in) or national portal to locate the responsible office.',
      },
      {
        step: 'Confirm required documents and fees officially',
        detail: 'CivicLens AI does not assume fees or mandatory document lists — check the exact service page.',
      },
      {
        step: 'Draft a clear enquiry or application note',
        detail: 'Use the Draft Generator below if you need a concise written message for an office or RTI/service enquiry.',
      }
    );
  }

  const documentsChecklist = primarySource?.requiredInfoHint?.length
    ? [...primarySource.requiredInfoHint]
    : [
        'Verify exact required documents directly on the issuing department’s official website.',
        'Do not attach sensitive IDs (Aadhaar/PAN/bank details) unless explicitly requested by a verified official portal.',
      ];

  const limitations = [t.localModeNotice, t.aiDisclaimer];
  if (!primarySource) {
    limitations.unshift(t.noSourceWarning);
  } else if (primarySource.limitations) {
    limitations.push(`Source scope note: ${primarySource.limitations}`);
  }
  if (hasAttachment) {
    limitations.push(
      'Without a live Gemini API key, CivicLens AI cannot visually inspect uploaded photographs or scanned PDFs. Please review and describe key details manually (or add GEMINI_API_KEY for live vision analysis).'
    );
  }

  const recommendedDocumentType =
    intent === 'civic_complaint'
      ? 'complaint'
      : intent === 'scheme_discovery'
        ? 'action-checklist'
        : 'enquiry';

  const nextRecommendedAction = primarySource
    ? intent === 'civic_complaint'
      ? `Generate your editable complaint draft below, fill in the missing placeholders, and submit it directly through ${primarySource.issuingOrganization} (${primarySource.url}).`
      : `Open ${primarySource.title} (${primarySource.url}) to verify official details, and optionally generate a checklist or enquiry draft below.`
    : 'Clarify your exact city/locality or service name, or verify directly on wb.gov.in / myscheme.gov.in.';

  const actionReadiness = computeActionReadiness({
    description,
    location,
    detectedCategory,
    intent,
    matchedSources,
    hasAttachment,
    missingInformation,
  });

  return {
    engineMode: 'local-rules',
    engineLabel: 'Verified Local Rule-Based Engine',
    engineNotice: t.localModeNotice,
    language: lang,
    mainConcern:
      description.trim().length > 100
        ? `${description.trim().slice(0, 97)}…`
        : description.trim(),
    detectedCategory,
    intent,
    recommendedDocumentType,
    summary,
    plainLanguageExplanation,
    likelyDepartment,
    userProvidedFacts,
    missingInformation,
    actionPlan,
    documentsChecklist,
    limitations,
    citedSourceIds: matchedSources.map((s) => s.id),
    verifiedSources: matchedSources,
    nextRecommendedAction,
    needsClarification: clarifyingQuestions.length > 0 && (isVague || !location.trim()),
    clarifyingQuestions: clarifyingQuestions.slice(0, 3),
    actionReadiness,
    aiDisclaimer: t.aiDisclaimer,
    generatedAt: new Date().toISOString(),
  };
}
