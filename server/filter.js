// First line of defence for text other people see. Reports and review catch the rest.
const WORDS = ['fuck\\w*', 'shit\\w*', 'bitch\\w*', 'cunts?', 'dick(head)?s?', 'cock(sucker)?s?', 'pussy', 'whores?', 'sluts?', 'bastards?', 'assholes?',
  'nigg(er|a)s?', 'fagg?(ot)?s?', 'retard(ed|s)?', 'trann(y|ies)', 'porn\\w*', 'nudes?', 'kys', 'kill yourself', 'rape[ds]?', 'rapist'];
const RUDE = new RegExp(`\\b(${WORDS.join('|')})\\b`, 'i');
const CONTACT = [
  /https?:|www\.|\b[\w-]+\.(com|net|org|gg|io|me|ly|app|tv|co)\b/i, // links
  /@\w/, // email addresses and handles
  /\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/, // phone numbers
  /\b(snap(chat)?|insta(gram)?|discord|whatsapp|telegram)\b/i,
];
const plain = (s) => s.toLowerCase().replace(/[013457$!]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', $: 's', '!': 'i' })[c]);

// Returns a reason to refuse the text, or null.
export function problemWith(text) {
  if (RUDE.test(text) || RUDE.test(plain(text))) return 'Please keep it kind and clean.';
  if (CONTACT.some((r) => r.test(text))) return 'Links and contact details are not allowed.';
  return null;
}
