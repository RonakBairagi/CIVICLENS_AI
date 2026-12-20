/**
 * Curated Registry of Verified Official Public Information Sources
 * Scope: Primarily Kolkata (KMC, NDITA/Sector V, Bidhannagar/Salt Lake),
 *        West Bengal state portals, and key Government of India portals.
 *
 * IMPORTANT: This is a curated MVP registry (NOT comprehensive coverage of all
 * Indian government services). Every URL and helpline below was verified via
 * web search during project development on 2026-12-20. Citizens should always
 * confirm current rules, timings, and eligibility on the official portal.
 */

export const REGISTRY_METADATA = {
  version: '2026-12-20',
  scopeDescription:
    'Curated MVP collection of 17 verified official portals covering Kolkata Municipal Corporation (KMC), Salt Lake Sector V (NDITA), Bidhannagar Municipal Corporation (BMC), West Bengal state services, and key national citizen portals.',
  isComprehensive: false,
  lastReviewed: '2026-12-20',
};

export const CIVIC_SOURCES = [
  {
    id: 'kmc-grievance',
    title: 'Grievance KMC 2.0 — Kolkata Municipal Corporation',
    issuingOrganization: 'Kolkata Municipal Corporation (KMC)',
    url: 'https://kmc.wb.gov.in',
    portalHomeUrl: 'https://www.kmcgov.in',
    geographicScope: ['kolkata', 'kmc'],
    jurisdictionLabel: 'Kolkata Municipal Corporation (Wards 1–144)',
    categories: ['roads', 'waste', 'drainage', 'streetlights', 'general'],
    keywords: [
      'road', 'pothole', 'footpath', 'broken road', 'damaged road', 'asphalt',
      'garbage', 'waste', 'trash', 'sanitation', 'sweeping', 'dustbin',
      'drain', 'drainage', 'waterlogging', 'sewer', 'sewerage', 'clogged', 'overflow',
      'streetlight', 'street light', 'lamp', 'dark road', 'broken light',
      'kmc', 'kolkata', 'municipal', 'ward', 'complaint', 'grievance',
      'রাস্তা', 'ভাঙা রাস্তা', 'আবর্জনা', 'জল জমা', 'নর্দমা', 'আলো', 'কলকাতা',
      'सड़क', 'गड्ढा', 'कचरा', 'जलजमाव', 'नाली', 'स्ट्रीट लाइट', 'कोलकाता'
    ],
    sourceType: 'grievance-portal',
    summary:
      'Official online grievance registration and tracking portal for Kolkata Municipal Corporation wards, covering road/pothole repairs (Complaint Code/Type 12), solid waste, drainage, and street lighting.',
    channels: [
      { label: 'Online Portal (Grievance KMC 2.0)', value: 'https://kmc.wb.gov.in' },
      { label: 'WhatsApp Complaint', value: '+91 83359 88888' },
      { label: 'Toll-Free Helpline', value: '1800-345-3375' },
      { label: 'Call Centre', value: '033-2226-9909 (Mon–Fri 10am–6pm, Sat 10am–5pm)' },
      { label: 'Short Code', value: '155360' },
      { label: '24/7 Control Room (emergencies / waterlogging)', value: '033-2286-1212 / 1313 / 1414' },
    ],
    requiredInfoHint: [
      'Exact street name and nearest landmark',
      'KMC Ward Number (if known)',
      'Clear photograph of the issue (optional, useful for WhatsApp/online filing)',
      'Save the system-generated Complaint Number for status tracking',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Applies only to areas within Kolkata Municipal Corporation (KMC) wards. Does NOT cover Salt Lake Sector V (NDITA), residential Salt Lake (BMC), New Town (NKDA), or Howrah.',
  },
  {
    id: 'kmc-main',
    title: 'KMC Official Civic Portal',
    issuingOrganization: 'Kolkata Municipal Corporation (KMC)',
    url: 'https://www.kmcgov.in',
    geographicScope: ['kolkata', 'kmc'],
    jurisdictionLabel: 'Kolkata Municipal Corporation',
    categories: ['roads', 'waste', 'drainage', 'streetlights', 'services', 'documentation', 'general'],
    keywords: [
      'kmc', 'kolkata', 'birth certificate', 'death certificate', 'property tax',
      'trade license', 'building plan', 'ward', 'borough', 'department', 'municipality',
      'জন্ম শংসাপত্র', 'পুরসভা', 'जन्म प्रमाण पत्र', 'नगर निगम'
    ],
    sourceType: 'department-portal',
    summary:
      'Main portal for KMC departments, borough/ward directories, municipal services, citizen charters, and direct links to Grievance KMC 2.0 and helpline directories.',
    channels: [
      { label: 'Official Website', value: 'https://www.kmcgov.in' },
      { label: 'KMC Chatbot', value: '83359 99111' },
    ],
    requiredInfoHint: [
      'Ward or Borough number helps locate the responsible department office',
      'Check the specific department tab before visiting in person',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Some sub-portals redirect to separate state-hosted domains. Verify office hours and document checklists on the specific department page.',
  },
  {
    id: 'ndita-sector-v',
    title: 'Nabadiganta Industrial Township Authority (NDITA)',
    issuingOrganization: 'Nabadiganta Industrial Township Authority (Govt. of West Bengal)',
    url: 'https://ndita.org/',
    geographicScope: ['salt-lake-sector-v', 'kolkata'],
    jurisdictionLabel: 'Salt Lake Sector V, Kolkata – 700091',
    categories: ['roads', 'waste', 'drainage', 'streetlights', 'services', 'general'],
    keywords: [
      'sector v', 'sector 5', 'salt lake sector v', 'nabadiganta', 'ndita',
      'techno india', 'college more', 'webel more', 'bidhannagar sector 5',
      'it hub', 'office', 'road', 'drain', 'waterlogging', 'streetlight', 'garbage',
      'সেক্টর ৫', 'সেক্টর ফাইভ', 'নবদিগন্ত', 'सेक्टर 5', 'नबदिगंत'
    ],
    sourceType: 'department-portal',
    summary:
      'Official civic authority for Salt Lake Sector V (Nabadiganta Industrial Township), responsible for township roads, drainage, sanitation, and street lighting instead of BMC or KMC.',
    channels: [
      { label: 'Official Website', value: 'https://ndita.org/' },
      { label: 'General Enquiries / Grievance Email', value: 'info@ndita.org' },
      { label: 'Phone', value: '+91 33 2357 0703' },
      { label: 'Office Address', value: 'Nabadiganta Bhavan, GN-20, Sector-V, Salt Lake, Kolkata – 700091' },
    ],
    requiredInfoHint: [
      'Exact block/plot number (e.g. GN/EP/EM block) or nearest crossing',
      'Clear photo and concise description of the civic problem',
      'Date and time noticed (helpful for recurring waterlogging or lighting outages)',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Covers Salt Lake Sector V only. Residential Salt Lake blocks (Sectors I, II, III) are governed by Bidhannagar Municipal Corporation (BMC), not NDITA.',
  },
  {
    id: 'bmc-salt-lake',
    title: 'Bidhannagar Municipal Corporation (BMC)',
    issuingOrganization: 'Bidhannagar Municipal Corporation',
    url: 'https://bmcwbgov.in/',
    geographicScope: ['bidhannagar', 'kolkata'],
    jurisdictionLabel: 'Salt Lake Residential (Sectors I–III) & BMC Wards 1–41',
    categories: ['roads', 'waste', 'drainage', 'streetlights', 'services', 'general'],
    keywords: [
      'bidhannagar', 'bmc', 'salt lake', 'sector i', 'sector ii', 'sector iii',
      'sector 1', 'sector 2', 'sector 3', 'karunamoyee', 'poura bhawan', 'rajarhat',
      'road', 'garbage', 'drain', 'streetlight', 'water',
      'বিধাননগর', 'সল্টলেক', 'बिधाननगर', 'सॉल्ट लेक'
    ],
    sourceType: 'grievance-portal',
    summary:
      'Official municipal authority for Bidhannagar / Salt Lake residential sectors (Wards 1–41) covering local roads, sanitation, water supply, street lights, and municipal services.',
    channels: [
      { label: 'Official Website', value: 'https://bmcwbgov.in/' },
      { label: 'Grievance / Complaint Helpline', value: '062922 34126' },
      { label: 'Contact Phone', value: '+91 33 2334 0314' },
      { label: 'Email', value: 'bidhannagar.corporation@gmail.com' },
      { label: 'HQ Address', value: 'Poura Bhawan, FD-415A, Sector-III, Salt Lake City, Kolkata – 700106' },
    ],
    requiredInfoHint: [
      'Block / Sector / Ward number',
      'Landmark near the affected spot',
      'Supporting photo if sending email or visiting Poura Bhawan',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Applies to BMC wards (including residential Salt Lake). Does NOT cover Sector V IT Township (handled by NDITA) or KMC wards.',
  },
  {
    id: 'wb-cmo-grievance',
    title: 'West Bengal CMO Grievance Portal (Sarasari Mukhyamantri)',
    issuingOrganization: "Chief Minister's Office, Government of West Bengal",
    url: 'https://cmo.wb.gov.in',
    geographicScope: ['west-bengal', 'kolkata', 'bidhannagar', 'salt-lake-sector-v'],
    jurisdictionLabel: 'State of West Bengal',
    categories: ['general', 'services', 'schemes', 'documentation', 'roads', 'drainage', 'waste'],
    keywords: [
      'cmo', 'chief minister', 'sarasari mukhyamantri', 'didi ke bolo', 'grievance',
      'unresolved', 'escalate', 'delay', 'west bengal', 'state government', 'corruption',
      'ration', 'housing', 'welfare', 'complaint status',
      'অভিযোগ', 'মুখ্যমন্ত্রী', 'সরাসরি মুখ্যমন্ত্রী', 'शिकायत', 'मुख्यमंत्री'
    ],
    sourceType: 'grievance-portal',
    summary:
      'Central state-level public grievance portal for West Bengal residents to submit unresolved administrative complaints, welfare-scheme delays, or track grievances via mobile OTP.',
    channels: [
      { label: 'Official Website', value: 'https://cmo.wb.gov.in' },
      { label: 'Status Tracking', value: 'Use "Know Your Grievance" with registered mobile OTP on cmo.wb.gov.in' },
    ],
    requiredInfoHint: [
      'Mobile number for OTP verification and status tracking',
      'Previous local complaint reference number (if escalating an unresolved issue)',
      'District, municipality/block, and concise factual summary',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Intended for West Bengal state governance matters. For routine potholes or garbage, file with the local municipal body (KMC, NDITA, or BMC) first for faster field response. Confirm current helpline numbers directly on cmo.wb.gov.in.',
  },
  {
    id: 'wb-state-portal',
    title: 'Government of West Bengal State Portal',
    issuingOrganization: 'Government of West Bengal',
    url: 'https://wb.gov.in',
    geographicScope: ['west-bengal', 'kolkata'],
    jurisdictionLabel: 'State of West Bengal',
    categories: ['services', 'schemes', 'documentation', 'general'],
    keywords: [
      'west bengal', 'state portal', 'department', 'directory', 'government', 'wb',
      'notification', 'notice', 'circular', 'service', 'official website',
      'পশ্চিমবঙ্গ', 'সরকারি', 'বিজ্ঞপ্তি', 'पश्चिम बंगाल', 'सरकारी', 'सूचना'
    ],
    sourceType: 'department-portal',
    summary:
      'Master gateway linking official departments, district portals, public notices, and citizen services of the Government of West Bengal.',
    channels: [{ label: 'Official Website', value: 'https://wb.gov.in' }],
    requiredInfoHint: [
      'Use the Departments or Services directory to locate the exact issuing office',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Acts as a gateway directory rather than a direct complaint filing form for individual municipal repairs.',
  },
  {
    id: 'wb-edistrict',
    title: 'West Bengal e-District Portal',
    issuingOrganization: 'Department of Information Technology & Electronics, Govt. of West Bengal',
    url: 'https://edistrict.wb.gov.in/',
    geographicScope: ['west-bengal', 'kolkata', 'bidhannagar'],
    jurisdictionLabel: 'State of West Bengal',
    categories: ['documentation', 'services', 'general'],
    keywords: [
      'edistrict', 'e-district', 'certificate', 'domicile', 'income certificate',
      'caste', 'residence', 'document', 'application', 'apply online', 'license',
      'শংসাপত্র', 'আয়', 'ডমিসাইল', 'আবেদন', 'प्रमाण पत्र', 'आय प्रमाण पत्र', 'आवेदन'
    ],
    sourceType: 'department-portal',
    summary:
      'Official online service delivery portal for citizen certificates and district-level government applications in West Bengal.',
    channels: [{ label: 'Official Website', value: 'https://edistrict.wb.gov.in/' }],
    requiredInfoHint: [
      'Create/log in with a registered citizen account',
      'Check the exact required supporting documents inside the specific service page before uploading',
      'Note the Application Identification Number (AIN) to track status',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Required documents, fees, and eligibility vary by specific certificate type — verify them directly on the portal before submitting.',
  },
  {
    id: 'banglarbhumi',
    title: 'Banglarbhumi — WB Land & Land Reforms Portal',
    issuingOrganization: 'Land & Land Reforms Department, Govt. of West Bengal',
    url: 'https://banglarbhumi.gov.in',
    geographicScope: ['west-bengal', 'kolkata'],
    jurisdictionLabel: 'State of West Bengal',
    categories: ['documentation', 'services', 'general'],
    keywords: [
      'land', 'plot', 'khatian', 'ror', 'mutation', 'property', 'record', 'banglarbhumi',
      'mouza', 'dag', 'deed', 'land map', 'conversion',
      'জমি', 'খতিয়ান', 'দাগ', 'মিউটেশন', 'বাংলারভূমি', 'भूमि', 'खतियान', 'म्यूटेशन'
    ],
    sourceType: 'department-portal',
    summary:
      'Official West Bengal portal for viewing land records (ROR/Khatian and Plot/Dag information), applying for mutation, viewing land maps, and paying applicable fees.',
    channels: [{ label: 'Official Website', value: 'https://banglarbhumi.gov.in' }],
    requiredInfoHint: [
      'District, Block, and Mouza name',
      'Khatian number or Plot (Dag) number',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Online records are informational; for legally certified copies or disputed title matters, consult the official BL&LRO office or legal counsel.',
  },
  {
    id: 'swasthya-sathi',
    title: 'Swasthya Sathi Scheme Official Portal',
    issuingOrganization: 'Department of Health & Family Welfare, Govt. of West Bengal',
    url: 'https://swasthyasathi.gov.in',
    geographicScope: ['west-bengal', 'kolkata', 'bidhannagar'],
    jurisdictionLabel: 'State of West Bengal',
    categories: ['schemes', 'services', 'documentation'],
    keywords: [
      'swasthya sathi', 'health', 'hospital', 'medical', 'insurance', 'cashless',
      'treatment', 'health card', 'family health', 'scheme', 'empanelled',
      'স্বাস্থ্য সাথী', 'হাসপাতাল', 'চিকিৎসা', 'স্বাস্থ্য কার্ড', 'स्वास्थ्य साथी', 'अस्पताल', 'बीमा'
    ],
    sourceType: 'scheme-portal',
    summary:
      'Official portal for West Bengal’s Swasthya Sathi health assurance scheme, offering information on coverage (reported up to ₹5 lakh per family per year for eligible secondary/tertiary care), empanelled hospitals, name verification, and application status.',
    channels: [{ label: 'Official Website', value: 'https://swasthyasathi.gov.in' }],
    requiredInfoHint: [
      'Verify family inclusion using "Find Your Name" / status check on the official portal',
      'Confirm whether the hospital is currently empanelled before admission',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'This summary does NOT guarantee eligibility or specific treatment coverage. Verify current package coverage and enrollment rules directly on swasthyasathi.gov.in or at local Duare Sarkar camps.',
  },
  {
    id: 'lakshmir-bhandar',
    title: 'Lakshmir Bhandar Official Portal',
    issuingOrganization: 'Department of Women & Child Development and Social Welfare, Govt. of West Bengal',
    url: 'https://socialsecurity.wb.gov.in',
    geographicScope: ['west-bengal', 'kolkata', 'bidhannagar'],
    jurisdictionLabel: 'State of West Bengal',
    categories: ['schemes', 'documentation', 'services'],
    keywords: [
      'lakshmir bhandar', 'laxmir bhandar', 'women', 'financial assistance', 'duare sarkar',
      'monthly grant', 'scheme', 'eligibility', 'bank account', 'status',
      'লক্ষ্মীর ভাণ্ডার', 'মহিলা', 'দুয়ারে সরকার', 'প্রকল্প', 'लक्ष्मी भंडार', 'महिला', 'योजना'
    ],
    sourceType: 'scheme-portal',
    summary:
      'Official social security portal for West Bengal’s Lakshmir Bhandar financial assistance scheme for eligible women residents (commonly ages 25–60; applications processed through official channels such as Duare Sarkar camps).',
    channels: [{ label: 'Official Portal', value: 'https://socialsecurity.wb.gov.in' }],
    requiredInfoHint: [
      'Confirm current age, household eligibility, and document list on the official portal or nearest Duare Sarkar camp',
      'Do not share OTPs or bank PINs with anyone claiming to process applications privately',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Grant amounts, eligibility rules, and camp schedules may be revised by government notification. Always verify directly on socialsecurity.wb.gov.in before applying.',
  },
  {
    id: 'kanyashree',
    title: 'Kanyashree Prakalpa Official Portal',
    issuingOrganization: 'Department of Women Development & Social Welfare, Govt. of West Bengal',
    url: 'https://wbkanyashree.gov.in',
    geographicScope: ['west-bengal', 'kolkata'],
    jurisdictionLabel: 'State of West Bengal',
    categories: ['schemes', 'documentation', 'services'],
    keywords: [
      'kanyashree', 'scholarship', 'girl', 'student', 'education', 'school', 'college',
      'k1', 'k2', 'k3', 'scheme', 'grant', 'prakalpa',
      'কন্যাশ্রী', 'ছাত্রী', 'বৃত্তি', 'কলেজ', 'স্কুল', 'कन्याश्री', 'छात्रा', 'छात्रवृत्ति'
    ],
    sourceType: 'scheme-portal',
    summary:
      'Official portal for West Bengal’s Kanyashree Prakalpa conditional cash transfer scheme supporting education and empowerment of adolescent girls (K1/K2 components via educational institutions).',
    channels: [{ label: 'Official Website', value: 'https://wbkanyashree.gov.in' }],
    requiredInfoHint: [
      'Applications are generally routed through the student’s recognized educational institution',
      'Verify exact age, income, and enrollment criteria on the official portal',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Eligibility varies by scheme tier (K1/K2/K3). CivicLens AI cannot verify institutional approval or individual eligibility.',
  },
  {
    id: 'wb-student-credit-card',
    title: 'West Bengal Student Credit Card (WBSCC)',
    issuingOrganization: 'Higher Education Department, Govt. of West Bengal',
    url: 'https://wbscc.wb.gov.in/',
    geographicScope: ['west-bengal', 'kolkata'],
    jurisdictionLabel: 'State of West Bengal (eligible students)',
    categories: ['schemes', 'documentation', 'services'],
    keywords: [
      'student credit card', 'wbscc', 'education loan', 'college loan', 'study loan',
      'tuition', 'hostel', 'btech', 'engineering', 'student', 'scholarship', 'scheme',
      'স্টুডেন্ট ক্রেডিট কার্ড', 'শিক্ষা ঋণ', 'ছাত্র', 'स्टूडेंट क्रेडिट कार्ड', 'शिक्षा ऋण', 'छात्र'
    ],
    sourceType: 'scheme-portal',
    summary:
      'Official portal for the West Bengal Student Credit Card scheme providing access to education loans (up to ₹10 lakh at subsidized interest per scheme guidelines) for eligible students pursuing recognized higher education or competitive exam coaching.',
    channels: [{ label: 'Official Portal', value: 'https://wbscc.wb.gov.in/' }],
    requiredInfoHint: [
      'Review official eligibility criteria (including residency duration, age limit, and course recognition) directly on wbscc.wb.gov.in',
      'Keep admission/institution details ready before starting registration',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Loan approval depends on official verification by the institution, Higher Education Department, and participating bank. Confirm current interest rates and document requirements on wbscc.wb.gov.in.',
  },
  {
    id: 'wbsedcl',
    title: 'WBSEDCL Official Consumer Portal',
    issuingOrganization: 'West Bengal State Electricity Distribution Company Limited',
    url: 'https://www.wbsedcl.in/',
    geographicScope: ['west-bengal', 'bidhannagar', 'salt-lake-sector-v'],
    jurisdictionLabel: 'WBSEDCL service areas across West Bengal (excluding CESC Kolkata core areas)',
    categories: ['services', 'streetlights', 'general'],
    keywords: [
      'electricity', 'power', 'power cut', 'outage', 'bill', 'meter', 'transformer',
      'voltage', 'wbsedcl', 'new connection', 'electric', 'wire', 'shock',
      'বিদ্যুৎ', 'কারেন্ট', 'বিল', 'মিটার', 'बिजली', 'बिल', 'मीटर', 'कटौती'
    ],
    sourceType: 'department-portal',
    summary:
      'Official portal for WBSEDCL electricity consumers to view/pay bills, apply for new connections, download receipts, and log service complaints.',
    channels: [{ label: 'Official Website', value: 'https://www.wbsedcl.in/' }],
    requiredInfoHint: [
      'Consumer ID / Installation Number from your electricity bill (do not share publicly)',
      'Exact pole/landmark location for outdoor line faults',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'IMPORTANT: Much of central Kolkata proper is served by CESC Limited rather than WBSEDCL. Check your electricity bill to confirm which utility supplies your address.',
  },
  {
    id: 'myscheme',
    title: 'myScheme — National Scheme Discovery Platform',
    issuingOrganization: 'Digital India Corporation / MeitY, Government of India',
    url: 'https://www.myscheme.gov.in/',
    geographicScope: ['india', 'west-bengal', 'kolkata', 'bidhannagar', 'salt-lake-sector-v'],
    jurisdictionLabel: 'All India (Central & State schemes)',
    categories: ['schemes', 'services', 'documentation', 'general'],
    keywords: [
      'scheme', 'yojana', 'prakalpa', 'eligibility', 'benefit', 'subsidy', 'pension',
      'scholarship', 'housing', 'farmer', 'student', 'women', 'senior citizen',
      'disability', 'central government', 'government scheme', 'myscheme',
      'প্রকল্প', 'যোজনা', 'সুবিধা', 'योजना', 'पात्रता', 'लाभ', 'सब्सिडी'
    ],
    sourceType: 'national-portal',
    summary:
      'Official Government of India platform to search, filter, and check indicative eligibility across hundreds of Central and State government welfare schemes.',
    channels: [{ label: 'Official Website', value: 'https://www.myscheme.gov.in/' }],
    requiredInfoHint: [
      'Select your State (e.g., West Bengal) and relevant category on the portal',
      'Check the "Documents Required" and "Application Process" tabs inside each official scheme page',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Indicative eligibility checks on myScheme do not guarantee approval. Final eligibility is determined by the implementing department.',
  },
  {
    id: 'umang',
    title: 'UMANG — Unified Mobile Application for New-age Governance',
    issuingOrganization: 'MeitY & NeGD, Government of India',
    url: 'https://web.umang.gov.in/',
    geographicScope: ['india', 'west-bengal', 'kolkata'],
    jurisdictionLabel: 'All India',
    categories: ['services', 'documentation', 'schemes', 'general'],
    keywords: [
      'umang', 'app', 'epfo', 'pf', 'passport', 'digilocker', 'pan', 'ration',
      'online service', 'government service', 'central service', 'pension',
      'পরিষেবা', 'অনলাইন', 'सेवा', 'ऑनलाइन', 'उमंग'
    ],
    sourceType: 'national-portal',
    summary:
      'Single official web and mobile gateway providing access to multiple Central, State, and local e-governance services across India.',
    channels: [{ label: 'Official Web Portal', value: 'https://web.umang.gov.in/' }],
    requiredInfoHint: [
      'Availability of specific West Bengal state services varies — search by department name inside UMANG',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'Not all municipal grievance forms are integrated into UMANG; use local municipal portals directly for Kolkata/Salt Lake infrastructure issues.',
  },
  {
    id: 'cpgrams',
    title: 'CPGRAMS — Centralised Public Grievance Redress & Monitoring System',
    issuingOrganization: 'DARPG, Government of India',
    url: 'https://pgportal.gov.in/',
    geographicScope: ['india', 'west-bengal', 'kolkata'],
    jurisdictionLabel: 'All India (Central Ministries & linked State matters)',
    categories: ['general', 'services', 'documentation'],
    keywords: [
      'cpgrams', 'pgportal', 'central grievance', 'central government', 'ministry',
      'bank', 'railway', 'postal', 'telecom', 'passport', 'unresolved', 'complaint',
      'কেন্দ্রীয় অভিযোগ', 'अभियोग', 'शिकायत', 'मंत्रालय'
    ],
    sourceType: 'grievance-portal',
    summary:
      'Official Government of India portal for lodging grievances related to Central Government ministries, departments, and public-sector services (railways, banking, postal, telecom, etc.).',
    channels: [{ label: 'Official Portal', value: 'https://pgportal.gov.in/' }],
    requiredInfoHint: [
      'Identify the responsible Central Ministry/Department',
      'Attach supporting correspondence or earlier reference numbers (redact sensitive data where unnecessary)',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'State/local municipal issues (like potholes or local garbage) are generally better handled first through KMC, NDITA, BMC, or WB CMO rather than CPGRAMS.',
  },
  {
    id: 'rti-online',
    title: 'RTI Online — Right to Information Portal (Govt. of India)',
    issuingOrganization: 'Department of Personnel & Training (DoPT), Govt. of India',
    url: 'https://www.rtionline.gov.in/',
    geographicScope: ['india'],
    jurisdictionLabel: 'Central Government Public Authorities',
    categories: ['documentation', 'services', 'general'],
    keywords: [
      'rti', 'right to information', 'public information', 'transparency', 'file rti',
      'appeal', 'information act', 'public authority', 'record',
      'তথ্য জানার অধিকার', 'আরটিআই', 'सूचना का अधिकार', 'आरटीआई'
    ],
    sourceType: 'rti-portal',
    summary:
      'Official portal for Indian citizens to file Right to Information (RTI) requests and first appeals to Central Government Ministries and Departments.',
    channels: [{ label: 'Official Website', value: 'https://www.rtionline.gov.in/' }],
    requiredInfoHint: [
      'Specify exact information/records sought (avoid vague or opinion questions)',
      'Verify whether the target office is a Central authority or a West Bengal State authority',
    ],
    lastVerified: '2026-12-20',
    limitations:
      'rtionline.gov.in applies to Central Government public authorities only. For West Bengal State/municipal bodies (like KMC or BMC), separate state RTI procedures and physical/state channels apply.',
  },
];

/**
 * Location normalization helper for jurisdiction-aware matching.
 */
export function normalizeLocationScope(location = '') {
  const loc = String(location || '').toLowerCase();
  const scopes = new Set();

  if (
    loc.includes('sector v') ||
    loc.includes('sector 5') ||
    loc.includes('sector-v') ||
    loc.includes('sector-5') ||
    loc.includes('nabadiganta') ||
    loc.includes('ndita') ||
    loc.includes('techno india') ||
    loc.includes('college more') ||
    loc.includes('webel')
  ) {
    scopes.add('salt-lake-sector-v');
    scopes.add('kolkata');
    scopes.add('west-bengal');
    scopes.add('india');
    return scopes;
  }

  if (
    loc.includes('bidhannagar') ||
    loc.includes('salt lake') ||
    loc.includes('sector i') ||
    loc.includes('sector ii') ||
    loc.includes('sector iii') ||
    loc.includes('sector 1') ||
    loc.includes('sector 2') ||
    loc.includes('sector 3') ||
    loc.includes('karunamoyee')
  ) {
    scopes.add('bidhannagar');
    scopes.add('kolkata');
    scopes.add('west-bengal');
    scopes.add('india');
    return scopes;
  }

  if (
    loc.includes('kolkata') ||
    loc.includes('calcutta') ||
    loc.includes('kmc') ||
    loc.includes('ballygunge') ||
    loc.includes('behala') ||
    loc.includes('jadavpur') ||
    loc.includes('shyambazar') ||
    loc.includes('tollygunge') ||
    loc.includes('garia') ||
    loc.includes('park street') ||
    loc.includes('dum dum') ||
    loc.includes('ward ')
  ) {
    scopes.add('kolkata');
    scopes.add('kmc');
    scopes.add('west-bengal');
    scopes.add('india');
    return scopes;
  }

  if (
    loc.includes('west bengal') ||
    loc.includes('wb') ||
    loc.includes('howrah') ||
    loc.includes('siliguri') ||
    loc.includes('durgapur') ||
    loc.includes('asansol') ||
    loc.includes('darjeeling') ||
    loc.includes('hooghly')
  ) {
    scopes.add('west-bengal');
    scopes.add('india');
    return scopes;
  }

  if (loc.trim().length > 0) {
    scopes.add('india');
  }

  return scopes;
}

/**
 * Retrieve and transparently rank verified sources for a query.
 * Never returns unrelated sources just to pad results.
 */
export function searchSources({ query = '', category = '', location = '', limit = 5 } = {}) {
  const q = String(query || '').toLowerCase().trim();
  const cat = String(category || '').toLowerCase().trim();
  const combinedText = `${q} ${location}`.toLowerCase();
  const scopes = normalizeLocationScope(combinedText);

  // If the user explicitly named a non-WB city outside Kolkata/WB (e.g. Mumbai/Delhi),
  // avoid wrongly suggesting WB-only portals as primary matches.
  const nonWbCities = [
    'mumbai', 'delhi', 'bengaluru', 'bangalore', 'chennai', 'hyderabad',
    'pune', 'jaipur', 'lucknow', 'ahmedabad', 'patna', 'bhopal', 'kochi', 'noida', 'gurgaon'
  ];
  const isOutsideWB =
    nonWbCities.some((city) => combinedText.includes(city)) &&
    !combinedText.includes('kolkata') &&
    !combinedText.includes('west bengal');

  const queryTokens = q
    .split(/[\s,.;:!?()/"'-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scored = CIVIC_SOURCES.map((source) => {
    // Filter out WB-only sources when user explicitly asks about a different Indian state
    if (
      isOutsideWB &&
      !source.geographicScope.includes('india')
    ) {
      return { source, score: -1, reasons: [], scopeWarning: 'West Bengal only' };
    }

    let score = 0;
    const reasons = [];

    // Keyword match
    let keywordMatches = 0;
    const matchedKeywords = [];
    for (const kw of source.keywords) {
      const kwLower = kw.toLowerCase();
      if (q.includes(kwLower) || (kwLower.length >= 4 && queryTokens.includes(kwLower))) {
        keywordMatches += 1;
        if (matchedKeywords.length < 4) matchedKeywords.push(kw);
      }
    }
    if (keywordMatches > 0) {
      score += Math.min(keywordMatches * 3, 15);
      reasons.push(`Matched terms: ${matchedKeywords.join(', ')}`);
    }

    // Category match (secondary boost only if category was specified or keywords matched)
    if (cat && source.categories.includes(cat)) {
      if (keywordMatches > 0 || !q) {
        score += 4;
        reasons.push(`Category match: ${cat}`);
      } else {
        score += 2;
        reasons.push(`Related category: ${cat}`);
      }
    }

    // Jurisdiction / geographic scope match
    let scopeWarning = null;
    if (scopes.size > 0) {
      const exactScopeMatch = source.geographicScope.some((s) => scopes.has(s));
      if (scopes.has('salt-lake-sector-v') && source.id === 'ndita-sector-v') {
        score += 8;
        reasons.push('Exact jurisdiction: Salt Lake Sector V');
      } else if (scopes.has('bidhannagar') && source.id === 'bmc-salt-lake') {
        score += 8;
        reasons.push('Exact jurisdiction: Bidhannagar / Salt Lake');
      } else if (scopes.has('kmc') && (source.id === 'kmc-grievance' || source.id === 'kmc-main')) {
        score += 6;
        reasons.push('Exact jurisdiction: Kolkata (KMC)');
      } else if (exactScopeMatch) {
        score += 2;
      } else if (!source.geographicScope.includes('india')) {
        score -= 4;
        scopeWarning = `Scope note: Applies to ${source.jurisdictionLabel}`;
      }
    }

    // Direct title/org search support
    if (q.length >= 3) {
      if (source.title.toLowerCase().includes(q)) {
        score += 10;
        reasons.push('Direct title match');
      } else if (source.issuingOrganization.toLowerCase().includes(q)) {
        score += 6;
        reasons.push('Issuing organization match');
      }
    }

    // Penalize generic directory unless few strong hits
    if (source.id === 'wb-state-portal' && keywordMatches <= 1) {
      score -= 2;
    }

    return { source, score, reasons, scopeWarning };
  });

  // Require meaningful relevance when a query is present
  const minThreshold = q.length > 0 ? 4 : 0;

  return scored
    .filter((item) => item.score >= minThreshold && item.score > 0 || (!q && !cat && item.score >= 0))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ source, score, reasons, scopeWarning }) => ({
      ...source,
      matchScore: score,
      matchReasons: reasons,
      scopeWarning,
    }));
}

export function getSourcesByIds(ids = []) {
  const idSet = new Set(ids);
  return CIVIC_SOURCES.filter((s) => idSet.has(s.id));
}
