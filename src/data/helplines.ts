export type HelplineTier = 'medical' | 'crisis' | 'deaddiction' | 'safety';

export interface Helpline {
  tier: HelplineTier;
  label: string;
  labelMl: string;
  number: string;
  note: string;
  noteMl: string;
}

export const HELPLINES: readonly Helpline[] = [
  {
    tier: 'medical',
    label: 'Emergency Ambulance',
    labelMl: 'അത്യാഗത വാഹനം',
    number: '108',
    note: 'Medical emergency: can\'t breathe, chest pain, severe shaking, very hot, confused',
    noteMl: 'മെഡിക്കൽ അത്യാഗതം: ശ്വാസകോശത്തിനുള്ള പ്രശ്നം, നെഞ്ചിൽ വേദന, കഠിനമായ വിറയൽ, അത്യന്തമായ ചൂട്, ഭ്രാന്തി',
  },
  {
    tier: 'medical',
    label: 'Unified Emergency & Police',
    labelMl: 'ഏകീകൃത അത്യാഗതം & പോലീസ്',
    number: '112',
    note: 'Medical emergencies, police, safety threats, violence',
    noteMl: 'മെഡിക്കൽ അത്യാഗതം, പോലീസ്, സുരക്ഷാ ഭീഷണി, വിപത്ത്',
  },
  {
    tier: 'crisis',
    label: 'Tele-MANAS (Mental Health)',
    labelMl: 'ടെലി-മാനസ് (മാനസിക ആരോഗ്യം)',
    number: '14416',
    note: '24/7 mental health crisis support, suicidal thoughts, acute distress',
    noteMl: '24/7 മാനസിക ആരോഗ്യ പ്രതിസന്ധി പിന്തുണ, ആത്മഹത്യയുടെ ചിന്തകൾ, തീവ്ര കഷ്ടം',
  },
  {
    tier: 'crisis',
    label: 'DISHA Kerala Health Helpline',
    labelMl: 'DISHA കേരളം ആരോഗ്യ ഹെൽപ്‌ലൈൻ',
    number: '1056',
    note: 'Kerala state health helpline; mental health, crisis support',
    noteMl: 'കേരളം സ്റ്റേറ്റ് ആരോഗ്യ ഹെൽപ്‌ലൈൻ; മാനസിക ആരോഗ്യ, പ്രതിസന്ധി പിന്തുണ',
  },
  {
    tier: 'crisis',
    label: 'KIRAN (24/7 Suicide Prevention)',
    labelMl: 'കിരണ് (24/7 ആത്മഹത്യ തടയൽ)',
    number: '1800-599-0019',
    note: 'Toll-free crisis and suicide prevention support',
    noteMl: 'സ്വതന്ത്ര കോൾ പ്രതിസന്ധി ഉപതാരണ',
  },
  {
    tier: 'deaddiction',
    label: 'Vimukthi (De-addiction & Recovery)',
    labelMl: 'വിമുക്തി (നിരോധനാസക്തി സേവനം)',
    number: '14405',
    note: 'State-wide toll-free; treatment, counselling, nearest de-addiction centre',
    noteMl: 'സ്റ്റേറ്റ്-വ്യാപ്ത സ്വതന്ത്ര കോൾ; ചികിത്സ, കൗൺസലിംഗ്, അടുത്തുള്ള നിരോധനാസക്തി കേന്ദ്രം',
  },
  {
    tier: 'safety',
    label: 'Women\'s Helpline (Domestic Violence, Safety)',
    labelMl: 'സ്ത്രീ ഹെൽപ്‌ലൈൻ (വീട്ടിലെ ബന്ധുത്വ സംഘർഷണം, സുരക്ഷ)',
    number: '181',
    note: 'Domestic violence, women\'s safety, immediate help',
    noteMl: 'വീട്ടിലെ ബന്ധുത്വ സംഘർഷണം, സ്ത്രീ സുരക്ഷ, തൽക്ഷണ സഹായം',
  },
  {
    tier: 'safety',
    label: 'Child Helpline (Child Safety)',
    labelMl: 'കുട്ടി ഹെൽപ്‌ലൈൻ (കുട്ടി സുരക്ഷ)',
    number: '1098',
    note: 'Child abuse, exploitation, neglect, immediate intervention',
    noteMl: 'കുട്ടി ദ്രോഹം, ചൂഷണം, അവഗണന, തൽക്ഷണ ഇടപെടൽ',
  },
];

export function helplinesForTier(tier: HelplineTier): readonly Helpline[] {
  return HELPLINES.filter((h) => h.tier === tier);
}
