export interface Phrase {
  id: string;
  category: 'Essentials' | 'Directions' | 'Food & drink' | 'Emergency';
  english: string;
  spanish: string;
  french: string;
}

export const PHRASE_CATEGORIES: Phrase['category'][] = [
  'Essentials',
  'Directions',
  'Food & drink',
  'Emergency',
];

export const PHRASES: Phrase[] = [
  { id: 'hello', category: 'Essentials', english: 'Hello, how are you?', spanish: 'Hola, ¿cómo estás?', french: 'Bonjour, comment allez-vous ?' },
  { id: 'thanks', category: 'Essentials', english: 'Thank you very much.', spanish: 'Muchas gracias.', french: 'Merci beaucoup.' },
  { id: 'help', category: 'Essentials', english: 'Can you help me, please?', spanish: '¿Puedes ayudarme, por favor?', french: 'Pouvez-vous m’aider, s’il vous plaît ?' },
  { id: 'slow', category: 'Essentials', english: 'Could you speak more slowly?', spanish: '¿Podrías hablar más despacio?', french: 'Pouvez-vous parler plus lentement ?' },
  { id: 'station', category: 'Directions', english: 'Where is the train station?', spanish: '¿Dónde está la estación de tren?', french: 'Où est la gare ?' },
  { id: 'left', category: 'Directions', english: 'Is it to the left or to the right?', spanish: '¿Está a la izquierda o a la derecha?', french: 'Est-ce à gauche ou à droite ?' },
  { id: 'airport', category: 'Directions', english: 'How far is the airport?', spanish: '¿A qué distancia está el aeropuerto?', french: 'À quelle distance est l’aéroport ?' },
  { id: 'water', category: 'Food & drink', english: 'A glass of water, please.', spanish: 'Un vaso de agua, por favor.', french: 'Un verre d’eau, s’il vous plaît.' },
  { id: 'bill', category: 'Food & drink', english: 'Could I have the bill, please?', spanish: '¿Me trae la cuenta, por favor?', french: 'L’addition, s’il vous plaît.' },
  { id: 'allergy', category: 'Food & drink', english: 'I have a food allergy.', spanish: 'Tengo una alergia alimentaria.', french: 'J’ai une allergie alimentaire.' },
  { id: 'doctor', category: 'Emergency', english: 'I need a doctor, please.', spanish: 'Necesito un médico, por favor.', french: 'J’ai besoin d’un médecin, s’il vous plaît.' },
  { id: 'pharmacy', category: 'Emergency', english: 'Where is the nearest pharmacy?', spanish: '¿Dónde está la farmacia más cercana?', french: 'Où est la pharmacie la plus proche ?' },
];

export const QUICK_STARTERS = [
  'Hello, how are you?',
  'Where is the train station?',
  'Thank you very much.',
  'Could you speak more slowly?',
];
