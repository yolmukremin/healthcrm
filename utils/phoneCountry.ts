/**
 * Phone number to country mapping utility
 * Detects country from phone number prefix
 */

interface CountryCode {
  code: string;
  country: string;
  flag?: string;
}

// Common country codes for health tourism
const COUNTRY_CODES: CountryCode[] = [
  { code: '+1', country: 'USA', flag: '🇺🇸' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+33', country: 'France', flag: '🇫🇷' },
  { code: '+49', country: 'Germany', flag: '🇩🇪' },
  { code: '+39', country: 'Italy', flag: '🇮🇹' },
  { code: '+34', country: 'Spain', flag: '🇪🇸' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱' },
  { code: '+32', country: 'Belgium', flag: '🇧🇪' },
  { code: '+41', country: 'Switzerland', flag: '🇨🇭' },
  { code: '+43', country: 'Austria', flag: '🇦🇹' },
  { code: '+46', country: 'Sweden', flag: '🇸🇪' },
  { code: '+47', country: 'Norway', flag: '🇳🇴' },
  { code: '+45', country: 'Denmark', flag: '🇩🇰' },
  { code: '+358', country: 'Finland', flag: '🇫🇮' },
  { code: '+351', country: 'Portugal', flag: '🇵🇹' },
  { code: '+30', country: 'Greece', flag: '🇬🇷' },
  { code: '+48', country: 'Poland', flag: '🇵🇱' },
  { code: '+420', country: 'Czech Republic', flag: '🇨🇿' },
  { code: '+36', country: 'Hungary', flag: '🇭🇺' },
  { code: '+40', country: 'Romania', flag: '🇷🇴' },
  { code: '+7', country: 'Russia', flag: '🇷🇺' },
  { code: '+90', country: 'Turkey', flag: '🇹🇷' },
  { code: '+971', country: 'UAE', flag: '🇦🇪' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦' },
  { code: '+974', country: 'Qatar', flag: '🇶🇦' },
  { code: '+965', country: 'Kuwait', flag: '🇰🇼' },
  { code: '+973', country: 'Bahrain', flag: '🇧🇭' },
  { code: '+968', country: 'Oman', flag: '🇴🇲' },
  { code: '+961', country: 'Lebanon', flag: '🇱🇧' },
  { code: '+20', country: 'Egypt', flag: '🇪🇬' },
  { code: '+212', country: 'Morocco', flag: '🇲🇦' },
  { code: '+27', country: 'South Africa', flag: '🇿🇦' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+81', country: 'Japan', flag: '🇯🇵' },
  { code: '+82', country: 'South Korea', flag: '🇰🇷' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾' },
  { code: '+66', country: 'Thailand', flag: '🇹🇭' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+64', country: 'New Zealand', flag: '🇳🇿' },
  { code: '+55', country: 'Brazil', flag: '🇧🇷' },
  { code: '+52', country: 'Mexico', flag: '🇲🇽' },
  { code: '+54', country: 'Argentina', flag: '🇦🇷' },
  { code: '+56', country: 'Chile', flag: '🇨🇱' },
  { code: '+57', country: 'Colombia', flag: '🇨🇴' },
  { code: '+387', country: 'Bosnia and Herzegovina', flag: '🇧🇦' },
  { code: '+382', country: 'Montenegro', flag: '🇲🇪' },
  { code: '+381', country: 'Serbia', flag: '🇷🇸' },
  { code: '+385', country: 'Croatia', flag: '🇭🇷' },
];

/**
 * Detects country from phone number
 * @param phone - Phone number in any format (e.g., +33123456789, 0033123456789, 33123456789)
 * @returns Country name or 'Unknown' if not found
 */
export const detectCountryFromPhone = (phone: string): string => {
  if (!phone) return 'Unknown';

  // Normalize phone number - remove spaces, dashes, parentheses
  let normalized = phone.replace(/[\s\-\(\)]/g, '');

  // Handle 00 prefix (international format)
  if (normalized.startsWith('00')) {
    normalized = '+' + normalized.substring(2);
  }

  // Ensure starts with +
  if (!normalized.startsWith('+')) {
    normalized = '+' + normalized;
  }

  // Try to match country codes (longest first to avoid false matches)
  const sortedCodes = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);

  for (const countryCode of sortedCodes) {
    if (normalized.startsWith(countryCode.code)) {
      return countryCode.country;
    }
  }

  return 'Unknown';
};

/**
 * Gets country code object from phone number
 * @param phone - Phone number
 * @returns CountryCode object or null
 */
export const getCountryCodeFromPhone = (phone: string): CountryCode | null => {
  if (!phone) return null;

  let normalized = phone.replace(/[\s\-\(\)]/g, '');
  if (normalized.startsWith('00')) {
    normalized = '+' + normalized.substring(2);
  }
  if (!normalized.startsWith('+')) {
    normalized = '+' + normalized;
  }

  const sortedCodes = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);

  for (const countryCode of sortedCodes) {
    if (normalized.startsWith(countryCode.code)) {
      return countryCode;
    }
  }

  return null;
};

/**
 * Gets all available country codes
 */
export const getAllCountryCodes = (): CountryCode[] => {
  return COUNTRY_CODES;
};

