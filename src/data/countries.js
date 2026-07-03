/** Home countries for worldwide users — primary IANA timezone per country */
export const COUNTRIES = [
  { code: 'DE', name: 'Germany', flag: '🇩🇪', timezone: 'Europe/Berlin' },
  { code: 'IN', name: 'India', flag: '🇮🇳', timezone: 'Asia/Kolkata' },
  { code: 'US', name: 'United States', flag: '🇺🇸', timezone: 'America/New_York' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', timezone: 'Europe/London' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', timezone: 'Europe/Istanbul' },
  { code: 'UA', name: 'Ukraine', flag: '🇺🇦', timezone: 'Europe/Kyiv' },
  { code: 'PL', name: 'Poland', flag: '🇵🇱', timezone: 'Europe/Warsaw' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', timezone: 'Europe/Madrid' },
  { code: 'FR', name: 'France', flag: '🇫🇷', timezone: 'Europe/Paris' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', timezone: 'Europe/Rome' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', timezone: 'Europe/Amsterdam' },
  { code: 'AT', name: 'Austria', flag: '🇦🇹', timezone: 'Europe/Vienna' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', timezone: 'Europe/Zurich' },
  { code: 'CN', name: 'China', flag: '🇨🇳', timezone: 'Asia/Shanghai' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', timezone: 'Asia/Tokyo' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', timezone: 'Asia/Seoul' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', timezone: 'America/Sao_Paulo' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', timezone: 'America/Mexico_City' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', timezone: 'America/Toronto' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', timezone: 'Australia/Sydney' },
  { code: 'AE', name: 'UAE', flag: '🇦🇪', timezone: 'Asia/Dubai' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', timezone: 'Asia/Riyadh' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', timezone: 'Africa/Cairo' },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬', timezone: 'Africa/Lagos' },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰', timezone: 'Asia/Karachi' },
  { code: 'BD', name: 'Bangladesh', flag: '🇧🇩', timezone: 'Asia/Dhaka' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳', timezone: 'Asia/Ho_Chi_Minh' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', timezone: 'Asia/Bangkok' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭', timezone: 'Asia/Manila' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩', timezone: 'Asia/Jakarta' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺', timezone: 'Europe/Moscow' },
  { code: 'OTHER', name: 'Other country', flag: '🌍', timezone: 'UTC' },
]

export function getCountry(code) {
  return COUNTRIES.find((c) => c.code === code) || COUNTRIES.find((c) => c.code === 'OTHER')
}

export function getCountryByTimezone(tz) {
  return COUNTRIES.find((c) => c.timezone === tz) || null
}
