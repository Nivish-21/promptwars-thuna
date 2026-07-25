export interface Centre {
  district: string;
  districtMl: string;
  name: string;
  phone: string;
}

export const CENTRES: readonly Centre[] = [
  {
    district: 'Thiruvananthapuram',
    districtMl: 'തിരുവനന്തപുരം',
    name: 'General Hospital, Neyyattinkara',
    phone: '0471-2222235',
  },
  {
    district: 'Kollam',
    districtMl: 'കൊല്ലം',
    name: 'RamaRao Memorial Hospital, Nedungolam, Chathannur',
    phone: '0474-2512324',
  },
  {
    district: 'Pathanamthitta',
    districtMl: 'പത്തനംതിട്ട',
    name: 'Ranni Thaluk Hospital',
    phone: '0473-5229589',
  },
  {
    district: 'Alappuzha',
    districtMl: 'അലപ്പുഴ',
    name: 'Mavelikara District Hospital',
    phone: '0479-2452267',
  },
  {
    district: 'Kottayam',
    districtMl: 'കോട്ടയം',
    name: 'Pala town Government Hospital',
    phone: '0482-2215154',
  },
  {
    district: 'Idukki',
    districtMl: 'ഇടുക്കി',
    name: 'Cheruthoni District Hospital',
    phone: '0486-2232474',
  },
  {
    district: 'Ernakulam',
    districtMl: 'എർണാകുളം',
    name: 'Government Hospital, Muvattupuzha',
    phone: '0485-2832360',
  },
  {
    district: 'Thrissur',
    districtMl: 'തൃശ്ശൂർ',
    name: 'Chalakkudi Thaluk Hospital',
    phone: '0480-2701823',
  },
  {
    district: 'Palakkad',
    districtMl: 'പാലക്കാട്',
    name: 'Kottathara Tribal Specialty Hospital',
    phone: '0492-4254392',
  },
  {
    district: 'Malappuram',
    districtMl: 'മലപ്പുരം',
    name: 'Nilambur Government Hospital',
    phone: '0493-1220351',
  },
  {
    district: 'Kozhikode',
    districtMl: 'കോഴിക്കോട്',
    name: 'Government Beach Hospital',
    phone: '0495-2365367',
  },
  {
    district: 'Wayanad',
    districtMl: 'വയനാട്',
    name: 'District Hospital, Mananthavady',
    phone: '0493-6206768',
  },
  {
    district: 'Kannur',
    districtMl: 'കണ്ണൂർ',
    name: 'Government Hospital, Payyannur',
    phone: '0498-5205716',
  },
  {
    district: 'Kasaragod',
    districtMl: 'കാസരഗോട്',
    name: 'Thaluk Hospital, Neeleswaram',
    phone: '0467-2282933',
  },
];

/**
 * Fallback toll-free number for all Vimukthi de-addiction services.
 * Use this if a specific district centre is unreachable.
 */
export const VIMUKTHI_TOLLFREE: string = '14405';

export function centresByDistrict(district: string): Centre | undefined {
  return CENTRES.find(
    (c) => c.district.toLowerCase() === district.toLowerCase()
  );
}
