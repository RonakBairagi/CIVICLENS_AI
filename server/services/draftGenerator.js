/**
 * Structured Editable Complaint / Application / Enquiry / Checklist Draft Generator.
 *
 * Strictly preserves user-provided facts and uses explicit [PLACEHOLDER] markers
 * for any missing personal details. Never invents names, addresses, dates, or IDs.
 */

function clean(str = '') {
  return String(str || '').trim();
}

export function generateDraft({
  documentType = 'complaint',
  language = 'en',
  issueSummary = '',
  description = '',
  category = 'general',
  location = '',
  incidentDate = '',
  departmentName = '',
  sourceUrl = '',
  attachmentNote = '',
  additionalNotes = '',
}) {
  const loc = clean(location) || '[EXACT STREET / LANDMARK / WARD OR SECTOR NUMBER]';
  const dateText = clean(incidentDate) || '[DATE OBSERVED / DD-MM-YYYY]';
  const dept = clean(departmentName) || '[RESPONSIBLE MUNICIPALITY / DEPARTMENT OFFICE]';
  const summaryLine = clean(issueSummary) || clean(description).slice(0, 90);
  const desc = clean(description);
  const attach = clean(attachmentNote);
  const notes = clean(additionalNotes);
  const channelNote = clean(sourceUrl)
    ? `Reference official portal (verify before submitting): ${clean(sourceUrl)}`
    : 'Submit through the verified official municipal/department portal or office.';

  let subject = '';
  let content = '';

  if (language === 'bn') {
    if (documentType === 'complaint') {
      subject = `অভিযোগ: ${summaryLine}`;
      content = [
        `প্রতি,`,
        `${dept}`,
        `স্থান: ${loc}`,
        ``,
        `বিষয়: ${subject}`,
        ``,
        `মহাশয়/মহাশয়া,`,
        ``,
        `আমি একজন স্থানীয় বাসিন্দা/নাগরিক হিসেবে নিম্নলিখিত নাগরিক সমস্যার বিষয়ে আপনার দৃষ্টি আকর্ষণ করছি:`,
        ``,
        `সমস্যার বিবরণ:`,
        `${desc}`,
        ``,
        `- স্থান / ল্যান্ডমার্ক: ${loc}`,
        `- সমস্যাটি লক্ষ্য করার তারিখ: ${dateText}`,
        `- বিভাগ: ${category}`,
        attach ? `- সংযুক্ত প্রমাণ: ${attach}` : `- সংযুক্ত প্রমাণ: [প্রাসঙ্গিক ছবি/নথি সংযুক্ত করুন, যদি থাকে]`,
        notes ? `- অতিরিক্ত তথ্য: ${notes}` : '',
        ``,
        `অনুরোধ:`,
        `অনুগ্রহ করে বিষয়টি পরিদর্শন করে প্রয়োজনীয় ব্যবস্থা গ্রহণ করুন এবং ভবিষ্যতে অবস্থা জানার জন্য একটি অভিযোগ নম্বর (Complaint Reference Number) প্রদান করুন।`,
        ``,
        `বিনীত,`,
        `[আপনার পুরো নাম]`,
        `[মোবাইল নম্বর]`,
        `[ইমেইল — ঐচ্ছিক]`,
        `তারিখ: [জমা দেওয়ার তারিখ]`,
        ``,
        `---`,
        `নোট: CivicLens AI স্বয়ংক্রিয়ভাবে এই অভিযোগ জমা দেয়নি। জমা দেওয়ার আগে সকল [PLACEHOLDER] তথ্য পূরণ করুন।`,
        channelNote,
      ]
        .filter((line) => line !== undefined)
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else if (documentType === 'application-letter') {
      subject = `আবেদন পত্র: ${summaryLine}`;
      content = [
        `প্রতি,`,
        `${dept}`,
        ``,
        `বিষয়: ${subject}`,
        ``,
        `মহাশয়/মহাশয়া,`,
        ``,
        `আমি নিম্নলিখিত বিষয়ে আবেদন/সহায়তা সম্পর্কে জানতে আগ্রহী:`,
        `${desc}`,
        ``,
        `- অবস্থান/জেলা: ${loc}`,
        `- তারিখ: ${dateText}`,
        notes ? `- অতিরিক্ত বিবরণ: ${notes}` : '',
        ``,
        `অনুগ্রহ করে সঠিক যোগ্যতার শর্তাবলী, প্রয়োজনীয় নথির তালিকা এবং আবেদন প্রক্রিয়া সম্পর্কে জানান।`,
        ``,
        `ধন্যবাদান্তে,`,
        `[আপনার পুরো নাম]`,
        `[মোবাইল নম্বর]`,
        `তারিখ: [জমা দেওয়ার তারিখ]`,
        ``,
        `---`,
        `নোট: এটি একটি খসড়া মাত্র — এটি সরকারি অনুমোদন নিশ্চিত করে না।`,
        channelNote,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else if (documentType === 'enquiry') {
      subject = `তথ্য অনুসন্ধান: ${summaryLine}`;
      content = [
        `প্রতি,`,
        `${dept}`,
        ``,
        `বিষয়: ${subject}`,
        ``,
        `নমস্কার,`,
        ``,
        `আমার প্রশ্ন/অনুসন্ধান: ${desc}`,
        `স্থান/অধিক্ষেত্র: ${loc}`,
        notes ? `অতিরিক্ত তথ্য: ${notes}` : '',
        ``,
        `অনুগ্রহ করে নিশ্চিত করুন:`,
        `1. এই বিষয়টি কি আপনার দপ্তরের অধীনে পড়ে?`,
        `2. আবেদন বা অভিযোগের জন্য কোন অফিসিয়াল পোর্টাল বা নথি প্রয়োজন?`,
        `3. আবেদন ট্র্যাক করার নিয়ম কী?`,
        ``,
        `ধন্যবাদ,`,
        `[আপনার নাম]`,
        `[যোগাযোগ নম্বর]`,
        ``,
        channelNote,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else {
      subject = `পদক্ষেপের তালিকা: ${summaryLine}`;
      content = [
        `CivicLens AI — ব্যক্তিগত পদক্ষেপের চেকলিস্ট`,
        `বিষয়: ${summaryLine}`,
        `সম্ভাব্য দপ্তর: ${dept}`,
        `স্থান: ${loc}`,
        ``,
        `☐ অফিসিয়াল পোর্টালে তথ্য যাচাই করুন (${clean(sourceUrl) || 'wb.gov.in / myscheme.gov.in'})`,
        `☐ সকল [PLACEHOLDER] তথ্য নিজের সঠিক তথ্য দিয়ে পূরণ করুন`,
        `☐ প্রয়োজনীয় নথি ও ছবি প্রস্তুত রাখুন (${attach || 'অফিসিয়াল নির্দেশিকা দেখুন'})`,
        `☐ OTP/ব্যাংক PIN কোনো অপরিচিত ব্যক্তির সাথে শেয়ার করবেন না`,
        `☐ জমা দেওয়ার পর রেফারেন্স/অভিযোগ নম্বর সংরক্ষণ করুন`,
        ``,
        `নোট: এই তালিকাটি কেবল প্রস্তুতির জন্য।`,
      ].join('\n');
    }
  } else if (language === 'hi') {
    if (documentType === 'complaint') {
      subject = `शिकायत: ${summaryLine}`;
      content = [
        `प्रति,`,
        `${dept}`,
        `स्थान: ${loc}`,
        ``,
        `विषय: ${subject}`,
        ``,
        `महोदय/महोदया,`,
        ``,
        `मैं एक नागरिक/निवासी के रूप में निम्नलिखित स्थानीय समस्या की ओर आपका ध्यान आकर्षित करना चाहता/चाहती हूँ:`,
        ``,
        `समस्या का विवरण:`,
        `${desc}`,
        ``,
        `- सटीक स्थान / लैंडमार्क: ${loc}`,
        `- समस्या देखे जाने की तिथि: ${dateText}`,
        `- श्रेणी: ${category}`,
        attach ? `- संलग्न साक्ष्य: ${attach}` : `- संलग्न साक्ष्य: [यदि उपलब्ध हो तो स्पष्ट फ़ोटो/दस्तावेज़ संलग्न करें]`,
        notes ? `- अतिरिक्त विवरण: ${notes}` : '',
        ``,
        `अनुरोध:`,
        `कृपया स्थल का निरीक्षण कर आवश्यक कार्रवाई करें और स्थिति ट्रैक करने हेतु शिकायत संदर्भ संख्या (Complaint Reference Number) प्रदान करें।`,
        ``,
        `भवदीय,`,
        `[आपका पूरा नाम]`,
        `[मोबाइल नंबर]`,
        `[ईमेल — वैकल्पिक]`,
        `तिथि: [जमा करने की तिथि]`,
        ``,
        `---`,
        `नोट: CivicLens AI ने यह शिकायत स्वतः जमा नहीं की है। भेजने से पहले सभी [PLACEHOLDER] रिक्त स्थान स्वयं भरें।`,
        channelNote,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else if (documentType === 'application-letter') {
      subject = `आवेदन पत्र: ${summaryLine}`;
      content = [
        `प्रति,`,
        `${dept}`,
        ``,
        `विषय: ${subject}`,
        ``,
        `महोदय/महोदया,`,
        ``,
        `मैं निम्नलिखित सेवा/योजना के संबंध में आवेदन एवं मार्गदर्शन चाहता/चाहती हूँ:`,
        `${desc}`,
        ``,
        `- स्थान/जिला: ${loc}`,
        `- तिथि: ${dateText}`,
        notes ? `- अतिरिक्त टिप्पणी: ${notes}` : '',
        ``,
        `कृपया पात्रता मानदंड, आवश्यक दस्तावेज़ों की सूची और आवेदन की आधिकारिक प्रक्रिया बताने की कृपा करें।`,
        ``,
        `धन्यवाद सहित,`,
        `[आपका पूरा नाम]`,
        `[मोबाइल नंबर]`,
        `तिथि: [जमा करने की तिथि]`,
        ``,
        `---`,
        `नोट: यह केवल संपादन योग्य ड्राफ्ट है और किसी स्वीकृति की गारंटी नहीं देता।`,
        channelNote,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else if (documentType === 'enquiry') {
      subject = `जानकारी हेतु अनुरोध: ${summaryLine}`;
      content = [
        `प्रति,`,
        `${dept}`,
        ``,
        `विषय: ${subject}`,
        ``,
        `नमस्कार,`,
        ``,
        `मेरा अनुरोध/प्रश्न: ${desc}`,
        `स्थान/क्षेत्राधिकार: ${loc}`,
        notes ? `अतिरिक्त जानकारी: ${notes}` : '',
        ``,
        `कृपया स्पष्ट करें:`,
        `1. क्या यह विषय आपके विभाग के अंतर्गत आता है?`,
        `2. आवेदन या शिकायत के लिए आधिकारिक पोर्टल और आवश्यक दस्तावेज़ क्या हैं?`,
        `3. स्थिति ट्रैक करने का माध्यम क्या है?`,
        ``,
        `धन्यवाद,`,
        `[आपका नाम]`,
        `[संपर्क नंबर]`,
        ``,
        channelNote,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else {
      subject = `कार्य योजना चेकलिस्ट: ${summaryLine}`;
      content = [
        `CivicLens AI — व्यक्तिगत कार्रवाई चेकलिस्ट`,
        `विषय: ${summaryLine}`,
        `संभावित विभाग: ${dept}`,
        `स्थान: ${loc}`,
        ``,
        `☐ आधिकारिक पोर्टल पर नवीनतम नियम सत्यापित करें (${clean(sourceUrl) || 'wb.gov.in / myscheme.gov.in'})`,
        `☐ सभी [PLACEHOLDER] जानकारी सटीक रूप से भरें`,
        `☐ आवश्यक दस्तावेज़/फ़ोटो तैयार रखें (${attach || 'आधिकारिक निर्देशिका जांचें'})`,
        `☐ OTP या बैंक PIN किसी अनजान व्यक्ति को न बताएं`,
        `☐ जमा करने के बाद संदर्भ संख्या (Reference ID) सुरक्षित रखें`,
        ``,
        `नोट: यह चेकलिस्ट केवल तैयारी हेतु है।`,
      ].join('\n');
    }
  } else {
    // English default
    if (documentType === 'complaint') {
      subject = `Civic Grievance: ${summaryLine}`;
      content = [
        `To,`,
        `${dept}`,
        `Jurisdiction / Location: ${loc}`,
        ``,
        `Subject: ${subject}`,
        ``,
        `Respected Sir/Madam,`,
        ``,
        `I am writing to bring the following civic issue to your attention for inspection and appropriate action:`,
        ``,
        `Description of the Issue:`,
        `${desc}`,
        ``,
        `Key Details:`,
        `- Location / Landmark: ${loc}`,
        `- Date Observed / Duration: ${dateText}`,
        `- Category: ${category}`,
        attach
          ? `- Supporting Evidence: ${attach}`
          : `- Supporting Evidence: [Attach clear photograph(s) or notice if available]`,
        notes ? `- Additional Notes: ${notes}` : '',
        ``,
        `Requested Action:`,
        `I kindly request that the concerned team inspect this location and undertake the necessary repair/resolution. Please also share a complaint reference number so that I may track the status of this grievance.`,
        ``,
        `Thank you for your time and assistance.`,
        ``,
        `Sincerely,`,
        `[YOUR FULL NAME]`,
        `[PHONE NUMBER]`,
        `[EMAIL ADDRESS — OPTIONAL]`,
        `Date: [SUBMISSION DATE]`,
        ``,
        `---`,
        `IMPORTANT: This draft was prepared with CivicLens AI and has NOT been submitted automatically. Replace every [PLACEHOLDER] with verified facts before submitting.`,
        channelNote,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else if (documentType === 'application-letter') {
      subject = `Application / Cover Letter: ${summaryLine}`;
      content = [
        `To,`,
        `${dept}`,
        ``,
        `Subject: ${subject}`,
        ``,
        `Respected Sir/Madam,`,
        ``,
        `I am submitting this cover note regarding the following public service or scheme request:`,
        ``,
        `${desc}`,
        ``,
        `Applicant Details (complete before submitting):`,
        `- Full Name: [YOUR FULL NAME]`,
        `- Address / District: ${loc}`,
        `- Contact Number: [PHONE NUMBER]`,
        `- Date: ${dateText}`,
        attach ? `- Enclosed Documents: ${attach}` : `- Enclosed Documents: [LIST ONLY DOCUMENTS REQUIRED BY THE OFFICIAL PORTAL]`,
        notes ? `- Additional Notes: ${notes}` : '',
        ``,
        `I request guidance on any additional formalities required to complete this application.`,
        ``,
        `Sincerely,`,
        `[YOUR FULL NAME]`,
        `[PHONE NUMBER]`,
        `Date: [SUBMISSION DATE]`,
        ``,
        `---`,
        `IMPORTANT: Confirm current eligibility, fees, and mandatory documents directly on the official portal before submission. This draft does not imply approval.`,
        channelNote,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else if (documentType === 'enquiry') {
      subject = `Public Service Enquiry: ${summaryLine}`;
      content = [
        `To,`,
        `${dept}`,
        ``,
        `Subject: ${subject}`,
        ``,
        `Hello,`,
        ``,
        `I would like clarification regarding the following civic service / information request:`,
        `${desc}`,
        ``,
        `Location / Jurisdiction: ${loc}`,
        notes ? `Additional context: ${notes}` : '',
        ``,
        `Could you kindly confirm:`,
        `1. Whether this request falls under your department’s jurisdiction.`,
        `2. The official portal, form, or office where I should proceed.`,
        `3. The current list of required documents and how to track status.`,
        ``,
        `Thank you,`,
        `[YOUR FULL NAME]`,
        `[PHONE NUMBER OR EMAIL]`,
        `Date: [DATE]`,
        ``,
        `---`,
        channelNote,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    } else {
      subject = `Action Checklist: ${summaryLine}`;
      content = [
        `CIVICLENS AI — PERSONAL ACTION CHECKLIST`,
        `Topic: ${summaryLine}`,
        `Likely Authority: ${dept}`,
        `Location / Scope: ${loc}`,
        ``,
        `☐ Step 1: Verify this authority/scheme directly on the official portal (${clean(sourceUrl) || 'https://wb.gov.in / https://www.myscheme.gov.in/'}).`,
        `☐ Step 2: Confirm exact eligibility criteria, fees, or ward/sector boundaries.`,
        `☐ Step 3: Collect only required supporting details/evidence (${attach || 'check the official portal checklist'}).`,
        `☐ Step 4: Fill out all [PLACEHOLDER] fields accurately — do not share OTPs/PINs with intermediaries.`,
        `☐ Step 5: Submit through the verified official channel and save your reference/acknowledgement number.`,
        `☐ Step 6: Update your status in CivicLens AI’s My Reports history for personal tracking.`,
        notes ? `\nNotes: ${notes}` : '',
        ``,
        `Disclaimer: This checklist is a preparation aid generated from user input and curated source links. It is not an official government notice.`,
      ]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n');
    }
  }

  return {
    documentType,
    language,
    subject,
    content,
    placeholdersDetected: (content.match(/\[[A-Z0-9 _—-]+\]/g) || []).filter(
      (v, i, arr) => arr.indexOf(v) === i
    ),
    createdAt: new Date().toISOString(),
  };
}
