// Characters commonly seen in mojibake (encoding corruption)
const MOJIBAKE_REGEX =
  /(Ã|Â|â€|â€™|â€œ|â€|å|æ|ð|ï|�)/;

// Accept only mostly-English text
const ENGLISH_REGEX = /^[A-Za-z0-9\s.,!?():;'"&/@#+\-_%[\]]+$/;

export const isReadableEnglish = (text = "") => {
  if (!text) return false;

  const cleaned = text.trim();

  if (cleaned.length < 5)
    return false;

  // reject obvious encoding corruption
  if (MOJIBAKE_REGEX.test(cleaned))
    return false;

  // remove urls before scoring
  const withoutUrls = cleaned.replace(/https?:\/\/\S+/g, "");

  const englishChars =
    (withoutUrls.match(/[A-Za-z0-9\s.,!?():;'"&/@#+\-_%[\]]/g) || []).length;

  const ratio = englishChars / withoutUrls.length;

  return ratio >= 0.90;
};