export interface Phrase {
  id: string;
  category: 'Essentials' | 'Directions' | 'Food & drink';
  english: string;
  french: string;
}

export const PHRASES: Phrase[] = [
  { id: 'hello', category: 'Essentials', english: 'Hello, how are you?', french: 'Bonjour, comment allez-vous ?' },
  { id: 'thanks', category: 'Essentials', english: 'Thank you very much.', french: 'Merci beaucoup.' },
  { id: 'help', category: 'Essentials', english: 'Can you help me, please?', french: 'Pouvez-vous m’aider, s’il vous plaît ?' },
  { id: 'station', category: 'Directions', english: 'Where is the train station?', french: 'Où est la gare ?' },
  { id: 'left', category: 'Directions', english: 'Is it to the left or to the right?', french: 'Est-ce à gauche ou à droite ?' },
  { id: 'water', category: 'Food & drink', english: 'A glass of water, please.', french: 'Un verre d’eau, s’il vous plaît.' },
  { id: 'bill', category: 'Food & drink', english: 'Could I have the bill, please?', french: 'L’addition, s’il vous plaît.' },
];
