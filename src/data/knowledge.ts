export interface KnowledgeItem {
  id: string;
  topic: string;
  en: string;
  ml: string;
  source: string;
}

export const KNOWLEDGE_BASE: readonly KnowledgeItem[] = [
  {
    id: 'craving-passes',
    topic: 'Cravings are temporary',
    en: 'Cravings are temporary and peak for 15–30 minutes. They pass, even if it feels like they won\'t. Urge-surfing—noticing the craving without acting—helps your brain learn that cravings are not commands.',
    ml: 'കാഗ്രതകൾ താത്കാലിക ആണ് കൂടാതെ 15-30 മിനിറ്റിനുള്ളിൽ പീക്കിലെത്തുന്നു. അവ കടന്നുപോകുന്നു, അത് പോകില്ലെന്നെന്ന് തോന്നിയാലും. കാഗ്രതയെ ശ്രദ്ധിക്കാതെ നിരീക്ഷിക്കുക എന്നത് നിങ്ങളുടെ മസ്തിഷ്കത്തെ പഠിപ്പിക്കുന്നു.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/19904665/',
  },
  {
    id: 'alcohol-withdrawal-danger',
    topic: 'Alcohol withdrawal can be fatal',
    en: 'Alcohol and benzodiazepine withdrawal can cause dangerous seizures and delirium tremens (DTs). Never quit suddenly without medical help. Seek 108 ambulance or 14405 Vimukthi if shaking, confusion, or hallucinations start.',
    ml: 'മദ്യപാനം ഉപസംഹരിക്കുന്നത് അപകടകരമായ സാധിക്കുന്നത് കൂടാതെ ഡിലിരിയം ട്രെമെൻസ് (DT) ഉണ്ടാകാം. മെഡിക്കൽ സഹായമില്ലാതെ പെട്ടെന്ന് നിർത്താരുത്. 108 വാഹനം അല്ലെങ്കിൽ 14405 വിമുക്തിയിൽ ആവശ്യപ്പെടുക വിറയൽ, ഭ്രാന്തി, ഭ്രാന്തിവികാരങ്ങൾ ആരംഭിച്ചാൽ.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/28188055/',
  },
  {
    id: 'stimulant-risks',
    topic: 'Methamphetamine and MDMA acute risks',
    en: 'Methamphetamine and MDMA (Ecstasy/Molly) can cause rapid heart rate, extreme body heat, psychosis, and seizures. Very high risk of overdose and death. Call 108 if chest pain, can\'t breathe, overheating, or losing touch with reality.',
    ml: 'മെതാംഫെതാമിൻ കൂടാതെ MDMA പെട്ടെൻ ഹൃദ്സ്പന്ദനം, അത്യന്തമായ ശരീര താപം, മാനസികരോഗം, സാധിക്കുന്നത് കാരണമാകാം. അമിത മാത്ര കൂടാതെ മരണത്തിന്റെ വളരെ ഉയർന്ന ഝുങ്കി. നെഞ്ചിൽ വേദന, ശ്വാസകോശത്തിനുള്ള കഷ്ടം, അത്യന്തമായ ചൂട് അല്ലെങ്കിൽ യാഥാർത്ഥ്യത്തിൽ നിന്ന് അകന്നപ്പോൾ 108 വിളിക്കുക.',
    source: 'https://emedicine.medscape.com/article/820918-treatment',
  },
  {
    id: 'ganja-facts',
    topic: 'Cannabis (ganja) in Kerala',
    en: 'Cannabis is the most-used drug among adolescents in Kerala, often supplied by peers. Withdrawal is mainly psychological—no life-threatening medical risk, but cravings can be intense. Breathing and coping skills help.',
    ml: 'കാനബിസ് കേരളത്തിൽ കൗമാരപ്രായവരുടെ ഏറ്റവും വളരെ ഉപയോഗിക്കപ്പെടുന്ന മയക്കം, പലപ്പോഴും കൂട്ടുകാരൻ സরബരാജ് നടത്തുന്നു. ഉപസംഹരണം പ്രധാനമായും മനസ്സിലെ കാര്യം—ജീവൻ ഭീഷണി മെഡിക്കൽ ഝുങ്കി നെയ്യ, പക്ഷേ കാഗ്രതകൾ തീവ്രം കഴിക്കും.',
    source: 'https://www.thenewsminute.com/kerala/ganja-most-consumed-drug-among-adolescents-kerala-shows-excise-survey-172663',
  },
  {
    id: 'stigma-shame',
    topic: 'Seeking help is not shameful',
    en: 'Addiction and recovery are health issues, not moral failures. In Kerala, many people hide their struggles due to shame, but asking for help is brave and necessary. Vimukthi and de-addiction centres treat thousands successfully.',
    ml: 'നിരോധനാസക്തി കൂടാതെ വീണ്ടെടുപ്പ് ആരോഗ്യ പ്രശ്നം, ധാർമ്മിക പരാജയം അല്ല. കേരളത്തിൽ, അনേകം ആളുകൾ വലിയ വൈകല്യം കാരണം തങ്ങളുടെ പോരാട്ടം ഡെക്കോനി ഗുപ്തമായി വക്കുന്നു, പക്ഷേ സഹായം ചോദിക്കുന്നത് ധീരമായ കൂടാതെ ആവശ്യ കാര്യം. വിമുക്തി കൂടാതെ നിരോധനാസക്തി കേന്ദ്രം ആയിരം ജനങ്ങൾ വിജയകരമായി സ്കൂല് നടത്തുന്നു.',
    source: 'https://vimukthi.kerala.gov.in/about-vimukthi/',
  },
  {
    id: 'what-is-vimukthi',
    topic: 'Vimukthi Mission and services',
    en: 'Vimukthi is Kerala\'s state-wide de-addiction and recovery programme, running 14 free district centres and a 24/7 helpline (14405). Services include counselling, detoxification, pharmacotherapy, and withdrawal management. Staffed by doctors and counsellors.',
    ml: 'വിമുക്തി കേരളത്തിന്റെ രാജ്യവ്യാപ്ത നിരോധനാസക്തി കൂടാതെ വീണ്ടെടുപ്പ് പരിപാടി, 14 സ്വതന്ത്ര ജില്ല കേന്ദ്രം കൂടാതെ 24/7 ഹെൽപ്‌ലൈൻ (14405) പ്രവർത്തിപ്പിക്കുന്നു. സേവനം കൗൺസലിംഗ്, ഡിടോക്സിഫിക്കേഷൻ, ഫാർമാകോതെരാപി, കൂടാതെ ഉപസംഹരണ നിരീക്ഷണം കൂടെ. ഡോക്ടർ കൂടാതെ കൗൺസലർ സ്റ്റാഫ് നടത്തുന്നു.',
    source: 'https://vimukthi.kerala.gov.in/about-vimukthi/',
  },
  {
    id: 'craving-vs-emergency',
    topic: 'Craving vs Medical Emergency',
    en: 'A craving is an urge to use—intense but not dangerous. A medical emergency is: can\'t breathe, chest pain, severe shaking, very hot, confused, seizures. Craving = breathing + coping. Emergency = call 108/112 now.',
    ml: 'കാഗ്രത ഉപയോഗിക്കാനുള്ള ആകാംക്ഷ—തീവ്രം പക്ഷേ അപകടകരം അല്ല. മെഡിക്കൽ അത്യാഗതം ആണ്: ശ്വാസകോശത്തിനുള്ള കഷ്ടം, നെഞ്ചിൽ വേദന, കഠിനമായ വിറയൽ, അത്യന്തമായ ചൂട്, ഭ്രാന്തി, സാധിക്കുന്നത്. കാഗ്രത = ശ്വാസകോശം + സാധിക്കാനുള്ള കഴിവ്. അത്യാഗതം = 108/112 വിളിക്കുക ഇപ്പോൾ.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/28188055/',
  },
  {
    id: 'suicidal-ideation-sud',
    topic: 'Suicidal thoughts in substance use disorders',
    en: 'People with substance use disorders are 10–14× more likely to have suicidal thoughts. If you or someone you know is thinking of self-harm, call 14416 Tele-MANAS, 1056 DISHA, or KIRAN 1800-599-0019 now.',
    ml: 'മെഡിക്കൽ നിരോധനാസക്തി ഉള്ള ആളുകൾ 10-14 ഗുണിതം കൂടുതൽ ആത്മഹത്യയുടെ ചിന്തകൾ സാധ്യത. നിങ്ങളോ കാരും പരിഗണിക്കുന്നിടത്ത് സ്ഫടിതം, 14416 ടെലി-മാനസ്, 1056 DISHA, അല്ലെങ്കിൽ KIRAN 1800-599-0019 വിളിക്കുക ഇപ്പോൾ.',
    source: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10799808/',
  },
  {
    id: 'craft-for-families',
    topic: 'CRAFT for caregivers',
    en: 'Community Reinforcement and Family Training (CRAFT) helps family members and caregivers encourage a loved one to seek treatment without confrontation. It increases treatment-seeking from 17% to 64% when used by families.',
    ml: 'കമ്മ്യൂണിറ്റി റിഇൻഫോഴ്സ്മെന്റ് കൂടാതെ കുടുംബ പരിശിക്ഷണം (CRAFT) കുടുംബ സദസ്യ കൂടാതെ കരുതൽക്കാരൻ ഉത്സാഹിപ്പിക്കാൻ സഹായ കരുതൽക്കാരൻ സമ്മതിയില്ലാതെ ചികിത്സ പാര്തനാ കാരണമാകാം. ചികിത്സ-തെരയൽ 17% നിന്ന് 64% ഉയർത്തുന്നു കുടുംബ വിനിയോഗം.',
    source: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11191224/',
  },
];

export function knowledgeById(id: string): KnowledgeItem | undefined {
  return KNOWLEDGE_BASE.find((k) => k.id === id);
}

export function knowledgeByTopic(topic: string): readonly KnowledgeItem[] {
  return KNOWLEDGE_BASE.filter((k) =>
    k.topic.toLowerCase().includes(topic.toLowerCase())
  );
}
