import type { CivicCategory, DocumentType, DraftTone, Language, ReportStatus } from '../types';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    assistant: string;
    services: string;
    documents: string;
    generator: string;
    reports: string;
    settings: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    forWhoTitle: string;
    forWhoBody: string;
    workflowTitle: string;
    examplesTitle: string;
    examplesSubtitle: string;
  };
  workflow: {
    describe: string;
    understand: string;
    verify: string;
    act: string;
    track: string;
  };
  categories: Record<CivicCategory, string>;
  docTypes: Record<DocumentType, string>;
  tones: Record<DraftTone, string>;
  statuses: Record<ReportStatus, string>;
  intake: {
    title: string;
    subtitle: string;
    descLabel: string;
    descPlaceholder: string;
    categoryLabel: string;
    locationLabel: string;
    locationPlaceholder: string;
    locationHint: string;
    uploadTitle: string;
    uploadHint: string;
    uploadButton: string;
    clearFile: string;
    analyzeButton: string;
    analyzing: string;
    privacyNote: string;
    validationError: string;
  };
  results: {
    summaryTitle: string;
    explanationTitle: string;
    deptTitle: string;
    sourcesTitle: string;
    noSourcesTitle: string;
    noSourcesBody: string;
    actionPlanTitle: string;
    checklistTitle: string;
    factsTitle: string;
    missingTitle: string;
    limitationsTitle: string;
    readinessTitle: string;
    clarificationTitle: string;
    verifiedTag: string;
    aiTag: string;
    userTag: string;
    openPortal: string;
    generateDraftCta: string;
    saveReportCta: string;
    savedToast: string;
    notSubmittedBanner: string;
    disclaimerPrefix: string;
    followUpTitle: string;
    followUpPlaceholder: string;
    followUpSend: string;
  };
  draft: {
    title: string;
    subtitle: string;
    typeLabel: string;
    toneLabel: string;
    incidentDateLabel: string;
    incidentDatePlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    regenerate: string;
    copy: string;
    copied: string;
    downloadTxt: string;
    printPdf: string;
    saveToHistory: string;
    placeholderWarning: string;
  };
  reports: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allStatuses: string;
    allCategories: string;
    showSamples: string;
    emptyTitle: string;
    emptyBody: string;
    startNew: string;
    sampleBadge: string;
    localBadge: string;
    deleteConfirm: string;
  };
  sourcesPage: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    scopeNote: string;
    lastVerified: string;
    noMatches: string;
  };
  common: {
    loading: string;
    errorTitle: string;
    retry: string;
    close: string;
    delete: string;
    view: string;
    back: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'CivicLens AI',
    tagline: 'Understand. Verify. Take Action.',
    nav: {
      home: 'Home',
      assistant: 'Civic Assistant',
      services: 'Explore Services',
      documents: 'Document Explainer',
      generator: 'Complaint Generator',
      reports: 'My Reports',
      settings: 'Settings',
    },
    hero: {
      badge: 'MLH HackDay TIU 2026 · Kolkata, West Bengal & India',
      title: 'Public information made clear, verified, and actionable.',
      subtitle:
        'Describe a civic problem, inspect a notice or photo, or ask about a government scheme in plain English, Hindi, or Bengali. CivicLens AI separates verified official sources from AI interpretation and helps you prepare editable documents responsibly.',
      primaryCta: 'Open Civic Assistant',
      secondaryCta: 'Explore Official Services',
      forWhoTitle: 'Designed for everyday citizens',
      forWhoBody:
        'Students navigating scholarships, residents reporting broken roads or drainage, families checking health schemes, and older citizens decoding public notices.',
      workflowTitle: 'One clear workflow from question to next step',
      examplesTitle: 'Start from a realistic Kolkata scenario',
      examplesSubtitle: 'Load any example directly into Civic Assistant without retyping.',
    },
    workflow: {
      describe: 'Describe',
      understand: 'Understand',
      verify: 'Verify',
      act: 'Act',
      track: 'Track',
    },
    categories: {
      auto: 'Auto-detect from description',
      roads: 'Damaged Roads & Footpaths',
      waste: 'Waste & Sanitation',
      drainage: 'Drainage & Waterlogging',
      streetlights: 'Street Lighting & Public Facilities',
      services: 'Public-Service Navigation',
      schemes: 'Government Scheme Discovery',
      documentation: 'Documents, Notices & Applications',
      general: 'General Civic Information',
    },
    docTypes: {
      complaint: 'Civic Complaint',
      enquiry: 'Public-Service Enquiry',
      'application-letter': 'Application Cover Letter',
      'clarification-request': 'Request for Clarification',
      'issue-summary': 'Structured Issue Summary',
      'action-checklist': 'Action Checklist',
    },
    tones: {
      formal: 'Formal',
      concise: 'Concise',
      'polite-urgent': 'Polite & Urgent',
      simple: 'Plain & Simple',
    },
    statuses: {
      draft: 'Draft',
      ready_to_submit: 'Ready to Submit',
      submitted_externally: 'Submitted Externally',
      resolved: 'Resolved',
      archived: 'Archived',
    },
    intake: {
      title: 'Civic Assistant',
      subtitle: 'Explain your problem or question in ordinary words — no department names required.',
      descLabel: 'What happened or what information do you need?',
      descPlaceholder:
        'Example: The road near College More in Salt Lake Sector V has deep potholes and waterlogging after rain. Which authority handles this?',
      categoryLabel: 'Category (optional)',
      locationLabel: 'City, locality, or ward (optional)',
      locationPlaceholder: 'e.g. Salt Lake Sector V, Kolkata or Gariahat, Ward 68',
      locationHint:
        'Helps route accurately between KMC wards, Salt Lake Sector V (NDITA), and residential Salt Lake (BMC).',
      uploadTitle: 'Optional photo or notice (Vision AI / Text extraction)',
      uploadHint: 'JPEG, PNG, WEBP, PDF, TXT, or CSV up to 5 MB. Processed in memory — never stored on disk.',
      uploadButton: 'Choose file',
      clearFile: 'Remove file',
      analyzeButton: 'Analyze & Verify Sources',
      analyzing: 'Analyzing and checking official sources…',
      privacyNote:
        'Never upload Aadhaar/PAN numbers, passwords, or OTPs. CivicLens AI processes only what you submit.',
      validationError: 'Please enter at least 6 characters describing your civic issue or question.',
    },
    results: {
      summaryTitle: 'Issue Summary',
      explanationTitle: 'Plain-Language Explanation',
      deptTitle: 'Likely Responsible Authority',
      sourcesTitle: 'Verified Official Sources',
      noSourcesTitle: 'No exact match in our curated MVP registry',
      noSourcesBody:
        'We do not fabricate links or phone numbers. Specify a Kolkata/West Bengal area or scheme name, or verify directly on wb.gov.in or india.gov.in.',
      actionPlanTitle: 'Step-by-Step Action Plan',
      checklistTitle: 'Information & Documents Checklist',
      factsTitle: 'Your Provided Details',
      missingTitle: 'Missing or Helpful Details',
      limitationsTitle: 'Limitations & Uncertainties',
      readinessTitle: 'Action Readiness Check',
      clarificationTitle: 'Helpful clarifications',
      verifiedTag: 'Verified Source',
      aiTag: 'Generated Guidance',
      userTag: 'User Input',
      openPortal: 'Open Official Portal',
      generateDraftCta: 'Open in Complaint Generator',
      saveReportCta: 'Save to My Reports',
      savedToast: 'Saved to your report history.',
      notSubmittedBanner:
        'Draft & guidance only: CivicLens AI has NOT submitted any complaint or application on your behalf. Submit directly through the verified official channel.',
      disclaimerPrefix: 'Responsibility note:',
      followUpTitle: 'Ask a follow-up question (stays in this issue context)',
      followUpPlaceholder: 'e.g. What reference details should I keep? Or can I escalate if unresolved?',
      followUpSend: 'Ask',
    },
    draft: {
      title: 'Complaint & Document Generator',
      subtitle:
        'Generate editable, fact-preserving drafts with explicit [PLACEHOLDER] markers for missing personal details.',
      typeLabel: 'Document type',
      toneLabel: 'Writing tone',
      incidentDateLabel: 'Date observed / reference date (optional)',
      incidentDatePlaceholder: 'e.g. 18 Dec 2026',
      notesLabel: 'Additional details (optional)',
      notesPlaceholder: 'e.g. Nearest shop landmark or lamp post number',
      regenerate: 'Generate / Refresh Draft',
      copy: 'Copy Draft',
      copied: 'Copied!',
      downloadTxt: 'Download .TXT',
      printPdf: 'Print / Save PDF',
      saveToHistory: 'Save to My Reports',
      placeholderWarning: 'Replace these placeholders before submitting:',
    },
    reports: {
      title: 'My Reports',
      subtitle: 'Revisit saved civic issues, review sources, copy drafts, and update progress.',
      searchPlaceholder: 'Search title, description, or location…',
      allStatuses: 'All statuses',
      allCategories: 'All categories',
      showSamples: 'Show clearly labeled [Example] records',
      emptyTitle: 'No matching reports yet',
      emptyBody: 'Analyze an issue in Civic Assistant or build a draft in Complaint Generator to save it here.',
      startNew: 'New Civic Issue',
      sampleBadge: 'Example (Read-only)',
      localBadge: 'Local Browser Only',
      deleteConfirm: 'Delete this personal report? This cannot be undone.',
    },
    sourcesPage: {
      title: 'Explore Official Services',
      subtitle:
        'Search verified official portals for Kolkata, West Bengal, and India — or inspect municipal jurisdictions on the open-source map.',
      searchPlaceholder: 'Search by department, scheme, road, drainage, ward, or portal name…',
      scopeNote:
        'Transparency note: This curated MVP registry contains 17 verified official sources — NOT comprehensive coverage of all Indian government services.',
      lastVerified: 'Last verified',
      noMatches: 'No official sources matched your search in our curated MVP registry.',
    },
    common: {
      loading: 'Loading…',
      errorTitle: 'Something went wrong',
      retry: 'Try again',
      close: 'Close',
      delete: 'Delete',
      view: 'View details',
      back: 'Back',
    },
  },
  hi: {
    appName: 'CivicLens AI',
    tagline: 'समझें। सत्यापित करें। कदम उठाएं।',
    nav: {
      home: 'होम',
      assistant: 'सिविक असिस्टेंट',
      services: 'सेवाएं खोजें',
      documents: 'दस्तावेज़ व्याख्या',
      generator: 'शिकायत जनरेटर',
      reports: 'मेरी रिपोर्ट्स',
      settings: 'सेटिंग्स',
    },
    hero: {
      badge: 'MLH HackDay TIU 2026 · कोलकाता, पश्चिम बंगाल व भारत',
      title: 'सरकारी जानकारी अब स्पष्ट, सत्यापित और समझने में सरल।',
      subtitle:
        'अपनी नागरिक समस्या लिखें, नोटिस या फ़ोटो जांचें, या किसी सरकारी योजना के बारे में हिंदी, अंग्रेज़ी या बांग्ला में पूछें। CivicLens AI सत्यापित आधिकारिक पोर्टल दिखाता है और संपादन योग्य ड्राफ्ट तैयार करता है।',
      primaryCta: 'सिविक असिस्टेंट खोलें',
      secondaryCta: 'आधिकारिक सेवाएं देखें',
      forWhoTitle: 'हर नागरिक के लिए बनाया गया',
      forWhoBody:
        'छात्रवृत्ति खोजने वाले छात्र, सड़क या जलजमाव से परेशान निवासी, स्वास्थ्य योजनाएँ समझने वाले परिवार और नोटिस पढ़ने में मदद चाहने वाले वरिष्ठ नागरिक।',
      workflowTitle: 'प्रश्न से कार्रवाई तक एक स्पष्ट प्रक्रिया',
      examplesTitle: 'कोलकाता का वास्तविक उदाहरण चुनें',
      examplesSubtitle: 'सीधे सिविक असिस्टेंट में लोड करने के लिए क्लिक करें।',
    },
    workflow: {
      describe: 'बताएं',
      understand: 'समझें',
      verify: 'सत्यापित करें',
      act: 'कार्रवाई करें',
      track: 'ट्रैक करें',
    },
    categories: {
      auto: 'विवरण से स्वतः पहचानें',
      roads: 'टूटी सड़कें व फुटपाथ',
      waste: 'कचरा व सफाई व्यवस्था',
      drainage: 'नाली व जलजमाव',
      streetlights: 'स्ट्रीट लाइट व सार्वजनिक सुविधाएँ',
      services: 'सरकारी सेवा मार्गदर्शन',
      schemes: 'सरकारी योजना खोज',
      documentation: 'दस्तावेज़, नोटिस व आवेदन',
      general: 'सामान्य नागरिक जानकारी',
    },
    docTypes: {
      complaint: 'शिकायत ड्राफ्ट',
      enquiry: 'सेवा जानकारी अनुरोध',
      'application-letter': 'आवेदन कवर पत्र',
      'clarification-request': 'स्पष्टीकरण अनुरोध',
      'issue-summary': 'संरचित समस्या सारांश',
      'action-checklist': 'व्यक्तिगत कार्य चेकलिस्ट',
    },
    tones: {
      formal: 'औपचारिक',
      concise: 'संक्षिप्त',
      'polite-urgent': 'विनम्र व त्वरित',
      simple: 'सरल भाषा',
    },
    statuses: {
      draft: 'ड्राफ्ट',
      ready_to_submit: 'जमा करने हेतु तैयार',
      submitted_externally: 'बाहरी पोर्टल पर जमा',
      resolved: 'समाधान हुआ',
      archived: 'संग्रहीत',
    },
    intake: {
      title: 'सिविक असिस्टेंट',
      subtitle: 'साधारण भाषा में अपनी समस्या या प्रश्न लिखें — विभाग का नाम जानना ज़रूरी नहीं।',
      descLabel: 'क्या समस्या है या आपको किस जानकारी की ज़रूरत है?',
      descPlaceholder:
        'उदाहरण: साल्ट लेक सेक्टर 5 में कॉलेज मोड़ के पास सड़क पर गहरे गड्ढे और जलजमाव है। शिकायत कहाँ करें?',
      categoryLabel: 'श्रेणी (वैकल्पिक)',
      locationLabel: 'शहर, इलाका या वार्ड (वैकल्पिक)',
      locationPlaceholder: 'जैसे: Salt Lake Sector V, Kolkata या Gariahat, Ward 68',
      locationHint: 'यह KMC, NDITA (सेक्टर 5) और BMC (साल्ट लेक) की सही पहचान करता है।',
      uploadTitle: 'वैकल्पिक फ़ोटो या नोटिस (Vision AI / टेक्स्ट निष्कर्षण)',
      uploadHint: 'JPEG, PNG, WEBP, PDF, TXT, या CSV (अधिकतम 5 MB)। केवल मेमोरी में प्रोसेस।',
      uploadButton: 'फ़ाइल चुनें',
      clearFile: 'फ़ाइल हटाएं',
      analyzeButton: 'विश्लेषण करें और स्रोत सत्यापित करें',
      analyzing: 'विश्लेषण और आधिकारिक स्रोत खोजे जा रहे हैं…',
      privacyNote: 'आधार/पैन नंबर, पासवर्ड या OTP अपलोड न करें।',
      validationError: 'कृपया अपनी समस्या का विवरण कम से कम 6 अक्षरों में लिखें।',
    },
    results: {
      summaryTitle: 'समस्या का सारांश',
      explanationTitle: 'सरल भाषा में व्याख्या',
      deptTitle: 'संभावित जिम्मेदार विभाग',
      sourcesTitle: 'सत्यापित आधिकारिक स्रोत',
      noSourcesTitle: 'हमारे क्यूरेटेड रजिस्ट्री में सटीक स्रोत नहीं मिला',
      noSourcesBody: 'हम नकली लिंक नहीं बनाते। कृपया wb.gov.in या india.gov.in पर सीधे सत्यापित करें।',
      actionPlanTitle: 'चरणबद्ध कार्य योजना',
      checklistTitle: 'आवश्यक जानकारी व दस्तावेज़ चेकलिस्ट',
      factsTitle: 'आपके द्वारा दी गई जानकारी',
      missingTitle: 'छूटी हुई या उपयोगी जानकारी',
      limitationsTitle: 'सीमाएँ एवं अनिश्चितताएँ',
      readinessTitle: 'तैयारी जांच (Action Readiness)',
      clarificationTitle: 'सहायक प्रश्न',
      verifiedTag: 'सत्यापित स्रोत',
      aiTag: 'तैयार मार्गदर्शन',
      userTag: 'उपयोगकर्ता इनपुट',
      openPortal: 'आधिकारिक पोर्टल खोलें',
      generateDraftCta: 'शिकायत जनरेटर में खोलें',
      saveReportCta: 'मेरी रिपोर्ट्स में सेव करें',
      savedToast: 'आपकी रिपोर्ट हिस्ट्री में सेव हो गया।',
      notSubmittedBanner:
        'केवल ड्राफ्ट व मार्गदर्शन: CivicLens AI ने आपकी ओर से कोई शिकायत जमा नहीं की है। आधिकारिक चैनल पर स्वयं जमा करें।',
      disclaimerPrefix: 'जिम्मेदारी सूचना:',
      followUpTitle: 'इसी संदर्भ में अगला प्रश्न पूछें',
      followUpPlaceholder: 'जैसे: शिकायत के बाद कौन सा रेफरेंस नंबर सुरक्षित रखें?',
      followUpSend: 'पूछें',
    },
    draft: {
      title: 'शिकायत और दस्तावेज़ जनरेटर',
      subtitle: 'सभी छूटे हुए व्यक्तिगत विवरण [PLACEHOLDER] के रूप में स्पष्ट छोड़े जाते हैं।',
      typeLabel: 'दस्तावेज़ का प्रकार',
      toneLabel: 'लेखन शैली (टोन)',
      incidentDateLabel: 'समस्या की तिथि (वैकल्पिक)',
      incidentDatePlaceholder: 'जैसे: 18 Dec 2026',
      notesLabel: 'अतिरिक्त जानकारी (वैकल्पिक)',
      notesPlaceholder: 'जैसे: नजदीकी दुकान या पोल नंबर',
      regenerate: 'ड्राफ्ट तैयार / अपडेट करें',
      copy: 'ड्राफ्ट कॉपी करें',
      copied: 'कॉपी हो गया!',
      downloadTxt: '.TXT डाउनलोड',
      printPdf: 'प्रिंट / PDF सेव',
      saveToHistory: 'मेरी रिपोर्ट्स में सेव करें',
      placeholderWarning: 'जमा करने से पहले इन्हें बदलें:',
    },
    reports: {
      title: 'मेरी रिपोर्ट्स',
      subtitle: 'अपनी पिछली रिपोर्ट देखें, स्रोत जांचें, ड्राफ्ट कॉपी करें और स्थिति अपडेट करें।',
      searchPlaceholder: 'शीर्षक, विवरण या स्थान खोजें…',
      allStatuses: 'सभी स्थितियाँ',
      allCategories: 'सभी श्रेणियाँ',
      showSamples: 'स्पष्ट रूप से चिह्नित [Example] रिकॉर्ड दिखाएं',
      emptyTitle: 'अभी कोई रिपोर्ट नहीं मिली',
      emptyBody: 'सिविक असिस्टेंट में किसी समस्या का विश्लेषण करें और सेव करें।',
      startNew: 'नई समस्या',
      sampleBadge: 'उदाहरण (केवल पढ़ने हेतु)',
      localBadge: 'केवल इस ब्राउज़र में',
      deleteConfirm: 'क्या आप इस व्यक्तिगत रिपोर्ट को हटाना चाहते हैं?',
    },
    sourcesPage: {
      title: 'आधिकारिक सेवाएं खोजें',
      subtitle: 'कोलकाता, पश्चिम बंगाल व भारत के सत्यापित पोर्टल — और ओपन-सोर्स मानचित्र।',
      searchPlaceholder: 'विभाग, योजना, सड़क, नाली या पोर्टल नाम से खोजें…',
      scopeNote: 'पारदर्शिता नोट: यह MVP निर्देशिका 17 सत्यापित स्रोतों का संग्रह है, संपूर्ण भारत की सभी सेवाओं की सूची नहीं।',
      lastVerified: 'अंतिम सत्यापन',
      noMatches: 'इस खोज के लिए कोई स्रोत नहीं मिला।',
    },
    common: {
      loading: 'लोड हो रहा है…',
      errorTitle: 'कुछ गलत हो गया',
      retry: 'फिर प्रयास करें',
      close: 'बंद करें',
      delete: 'हटाएं',
      view: 'विवरण देखें',
      back: 'वापस',
    },
  },
  bn: {
    appName: 'CivicLens AI',
    tagline: 'বুঝুন। যাচাই করুন। পদক্ষেপ নিন।',
    nav: {
      home: 'হোম',
      assistant: 'সিভিক অ্যাসিস্ট্যান্ট',
      services: 'পরিষেবা খুঁজুন',
      documents: 'নথি ব্যাখ্যা',
      generator: 'অভিযোগ জেনারেটর',
      reports: 'আমার রিপোর্ট',
      settings: 'সেটিংস',
    },
    hero: {
      badge: 'MLH HackDay TIU 2026 · কলকাতা, পশ্চিমবঙ্গ ও ভারত',
      title: 'সরকারি তথ্য এখন সহজ, যাচাইকৃত ও কার্যকর।',
      subtitle:
        'আপনার নাগরিক সমস্যা লিখুন, নোটিশ বা ছবি যাচাই করুন, অথবা সরকারি প্রকল্প সম্পর্কে সহজ বাংলা, ইংরেজি বা হিন্দিতে জানুন। CivicLens AI যাচাইকৃত পোর্টাল ও সম্পাদনাযোগ্য খসড়া দেয়।',
      primaryCta: 'সিভিক অ্যাসিস্ট্যান্ট খুলুন',
      secondaryCta: 'অফিসিয়াল পরিষেবা দেখুন',
      forWhoTitle: 'সকল নাগরিকের জন্য তৈরি',
      forWhoBody:
        'ছাত্রছাত্রী, এলাকার বাসিন্দা, পরিবার ও প্রবীণ নাগরিক যারা সরকারি পরিষেবা, প্রকল্প বা অভিযোগের সঠিক পথ খুঁজছেন।',
      workflowTitle: 'প্রশ্ন থেকে পদক্ষেপ পর্যন্ত সহজ ধাপ',
      examplesTitle: 'কলকাতার বাস্তব উদাহরণ দিয়ে শুরু করুন',
      examplesSubtitle: 'সরাসরি সিভিক অ্যাসিস্ট্যান্টে লোড করতে ক্লিক করুন।',
    },
    workflow: {
      describe: 'বর্ণনা করুন',
      understand: 'বুঝুন',
      verify: 'যাচাই করুন',
      act: 'পদক্ষেপ নিন',
      track: 'ট্র্যাক করুন',
    },
    categories: {
      auto: 'বিবরণ দেখে নিজে বুঝুন',
      roads: 'ভাঙা রাস্তা ও ফুটপাত',
      waste: 'আবর্জনা ও পরিচ্ছন্নতা',
      drainage: 'নর্দমা ও জল জমা',
      streetlights: 'স্ট্রিট লাইট ও সরকারি সুবিধা',
      services: 'সরকারি সেবা নির্দেশিকা',
      schemes: 'সরকারি প্রকল্প অনুসন্ধান',
      documentation: 'নথি, নোটিশ ও আবেদন',
      general: 'সাধারণ নাগরিক তথ্য',
    },
    docTypes: {
      complaint: 'অভিযোগের খসড়া',
      enquiry: 'তথ্য অনুসন্ধান',
      'application-letter': 'আবেদন কভার লেটার',
      'clarification-request': 'স্পষ্টীকরণের অনুরোধ',
      'issue-summary': 'সমস্যার সারসংক্ষেপ',
      'action-checklist': 'পদক্ষেপের তালিকা',
    },
    tones: {
      formal: 'আনুষ্ঠানিক',
      concise: 'সংক্ষিপ্ত',
      'polite-urgent': 'ভদ্র ও জরুরি',
      simple: 'সহজ ও সরল',
    },
    statuses: {
      draft: 'খসড়া',
      ready_to_submit: 'জমা দেওয়ার জন্য প্রস্তুত',
      submitted_externally: 'বাইরের পোর্টালে জমা',
      resolved: 'সমাধান হয়েছে',
      archived: 'সংরক্ষিত',
    },
    intake: {
      title: 'সিভিক অ্যাসিস্ট্যান্ট',
      subtitle: 'সাধারণ ভাষায় সমস্যা লিখুন — দপ্তরের নাম জানার প্রয়োজন নেই।',
      descLabel: 'কী হয়েছে বা আপনার কী তথ্য প্রয়োজন?',
      descPlaceholder:
        'উদাহরণ: সল্টলেক সেক্টর ৫-এর কলেজ মোড়ের কাছে রাস্তায় বড় গর্ত ও জল জমেছে। কোথায় অভিযোগ করব?',
      categoryLabel: 'বিভাগ (ঐচ্ছিক)',
      locationLabel: 'শহর, এলাকা বা ওয়ার্ড (ঐচ্ছিক)',
      locationPlaceholder: 'যেমন: Salt Lake Sector V, Kolkata বা Gariahat, Ward 68',
      locationHint: 'KMC, NDITA (সেক্টর ৫) এবং BMC (সল্টলেক)-এর সঠিক এলাকা নির্ধারণে সহায়ক।',
      uploadTitle: 'ঐচ্ছিক ছবি বা নোটিশ (Vision AI / টেক্সট)',
      uploadHint: 'JPEG, PNG, WEBP, PDF, TXT বা CSV (সর্বোচ্চ ৫ MB)। শুধুমাত্র মেমোরিতে প্রক্রিয়া।',
      uploadButton: 'ফাইল বাছুন',
      clearFile: 'ফাইল সরান',
      analyzeButton: 'বিশ্লেষণ ও সোর্স যাচাই করুন',
      analyzing: 'বিশ্লেষণ ও অফিসিয়াল সোর্স খোঁজা হচ্ছে…',
      privacyNote: 'আধার/প্যান নম্বর, পাসওয়ার্ড বা OTP আপলোড করবেন না।',
      validationError: 'অনুগ্রহ করে অন্তত ৬টি অক্ষরে আপনার সমস্যা লিখুন।',
    },
    results: {
      summaryTitle: 'সমস্যার সারসংক্ষেপ',
      explanationTitle: 'সহজ ভাষায় ব্যাখ্যা',
      deptTitle: 'সম্ভাব্য দায়িত্বপ্রাপ্ত দপ্তর',
      sourcesTitle: 'যাচাইকৃত অফিসিয়াল সোর্স',
      noSourcesTitle: 'আমাদের কিউরেটেড রেজিস্ট্রিতে সঠিক সোর্স পাওয়া যায়নি',
      noSourcesBody: 'আমরা বানানো লিংক দিই না। wb.gov.in বা india.gov.in-এ সরাসরি যাচাই করুন।',
      actionPlanTitle: 'ধাপে ধাপে কাজের পরিকল্পনা',
      checklistTitle: 'প্রয়োজনীয় তথ্য ও নথির তালিকা',
      factsTitle: 'আপনার দেওয়া তথ্য',
      missingTitle: 'অনুপস্থিত বা সহায়ক তথ্য',
      limitationsTitle: 'সীমাবদ্ধতা ও অনিশ্চয়তা',
      readinessTitle: 'প্রস্তুতি যাচাই (Action Readiness)',
      clarificationTitle: 'সহায়ক প্রশ্ন',
      verifiedTag: 'যাচাইকৃত সোর্স',
      aiTag: 'তৈরি নির্দেশিকা',
      userTag: 'আপনার ইনপুট',
      openPortal: 'অফিসিয়াল পোর্টাল খুলুন',
      generateDraftCta: 'অভিযোগ জেনারেটরে খুলুন',
      saveReportCta: 'আমার রিপোর্টে সেভ করুন',
      savedToast: 'আপনার রিপোর্ট তালিকায় সেভ হয়েছে।',
      notSubmittedBanner:
        'কেবল খসড়া ও নির্দেশিকা: CivicLens AI আপনার হয়ে কোনো অভিযোগ জমা দেয়নি। অফিসিয়াল চ্যানেলে নিজে জমা দিন।',
      disclaimerPrefix: 'দায়িত্বশীল তথ্য:',
      followUpTitle: 'এই প্রসঙ্গে পরবর্তী প্রশ্ন করুন',
      followUpPlaceholder: 'যেমন: অভিযোগের পর কোন রেফারেন্স নম্বর সংরক্ষণ করব?',
      followUpSend: 'জিজ্ঞাসা করুন',
    },
    draft: {
      title: 'অভিযোগ ও নথি জেনারেটর',
      subtitle: 'অনুপস্থিত ব্যক্তিগত তথ্যের জন্য স্পষ্ট [PLACEHOLDER] চিহ্ন রাখা হয়।',
      typeLabel: 'নথির ধরন',
      toneLabel: 'লেখার ভঙ্গি (টোন)',
      incidentDateLabel: 'ঘটনার তারিখ (ঐচ্ছিক)',
      incidentDatePlaceholder: 'যেমন: 18 Dec 2026',
      notesLabel: 'অতিরিক্ত নোট (ঐচ্ছিক)',
      notesPlaceholder: 'যেমন: কাছের দোকান বা পোল নম্বর',
      regenerate: 'খসড়া তৈরি / আপডেট করুন',
      copy: 'খসড়া কপি করুন',
      copied: 'কপি হয়েছে!',
      downloadTxt: '.TXT ডাউনলোড',
      printPdf: 'প্রিন্ট / PDF সেভ',
      saveToHistory: 'আমার রিপোর্টে সেভ করুন',
      placeholderWarning: 'জমা দেওয়ার আগে এগুলো পূরণ করুন:',
    },
    reports: {
      title: 'আমার রিপোর্ট',
      subtitle: 'আগের রিপোর্ট দেখুন, সোর্স যাচাই করুন, খসড়া কপি করুন ও অগ্রগতি আপডেট করুন।',
      searchPlaceholder: 'শিরোনাম, বিবরণ বা স্থান খুঁজুন…',
      allStatuses: 'সকল অবস্থা',
      allCategories: 'সকল বিভাগ',
      showSamples: 'স্পষ্টভাবে চিহ্নিত [Example] উদাহরণ দেখান',
      emptyTitle: 'এখনো কোনো রিপোর্ট নেই',
      emptyBody: 'সিভিক অ্যাসিস্ট্যান্টে কোনো সমস্যা বিশ্লেষণ করে সেভ করুন।',
      startNew: 'নতুন সমস্যা',
      sampleBadge: 'উদাহরণ (শুধু দেখার জন্য)',
      localBadge: 'শুধু এই ব্রাউজারে',
      deleteConfirm: 'এই ব্যক্তিগত রিপোর্টটি মুছে ফেলতে চান?',
    },
    sourcesPage: {
      title: 'অফিসিয়াল পরিষেবা খুঁজুন',
      subtitle: 'কলকাতা, পশ্চিমবঙ্গ ও ভারতের যাচাইকৃত পোর্টাল — এবং ওপেন-সোর্স মানচিত্র।',
      searchPlaceholder: 'দপ্তর, প্রকল্প, রাস্তা, নর্দমা বা পোর্টাল নাম লিখুন…',
      scopeNote: 'স্বচ্ছতা নোট: এটি ১৭টি যাচাইকৃত সোর্সের MVP সংগ্রহ, ভারতের সকল সরকারি সেবার পূর্ণ তালিকা নয়।',
      lastVerified: 'সর্বশেষ যাচাই',
      noMatches: 'এই অনুসন্ধানের সাথে মিলে এমন কোনো সোর্স পাওয়া যায়নি।',
    },
    common: {
      loading: 'লোড হচ্ছে…',
      errorTitle: 'একটি সমস্যা হয়েছে',
      retry: 'আবার চেষ্টা করুন',
      close: 'বন্ধ করুন',
      delete: 'মুছুন',
      view: 'বিস্তারিত দেখুন',
      back: 'ফিরে যান',
    },
  },
};

export const DEMO_SCENARIOS: Array<{
  id: string;
  tag: string;
  title: string;
  category: CivicCategory;
  location: string;
  description: string;
}> = [
  {
    id: 'kmc-road',
    tag: 'Primary Demo · Infrastructure',
    title: 'Damaged road near Ballygunge / Gariahat',
    category: 'roads',
    location: 'Gariahat crossing, Kolkata (KMC area)',
    description:
      'There are several deep potholes and broken asphalt near the footpath side of the road causing hazards for commuters and two-wheelers, especially after rain. Which authority handles this and how do I draft a proper complaint?',
  },
  {
    id: 'ndita-drain',
    tag: 'Jurisdiction Intelligence · Sector V',
    title: 'Waterlogging & clogged drain in Salt Lake Sector V',
    category: 'drainage',
    location: 'Salt Lake Sector V, near College More, Kolkata',
    description:
      'Rainwater is not draining near our office lane in Salt Lake Sector V and the street gets flooded during monsoon showers. Should I complain to KMC, BMC, or someone else?',
  },
  {
    id: 'wbscc-scheme',
    tag: 'Scheme Discovery · Students',
    title: 'West Bengal Student Credit Card guidance',
    category: 'schemes',
    location: 'Kolkata, West Bengal',
    description:
      'I am a first-year BTech student in West Bengal and want to understand how the West Bengal Student Credit Card works, the official website to check eligibility, and what steps to follow.',
  },
  {
    id: 'lakshmir-bhandar',
    tag: 'Public Welfare · Families',
    title: 'Lakshmir Bhandar & Swasthya Sathi portals',
    category: 'schemes',
    location: 'Bidhannagar, West Bengal',
    description:
      'My mother wants to verify official information about Lakshmir Bhandar and Swasthya Sathi without going through middlemen. Which official websites should we check?',
  },
];
