
export type Role = 'user' | 'model';

export interface Message {
  role: Role;
  text: string;
  image?: string;
  isThinking?: boolean;
}

export interface TutorState {
  messages: Message[];
  isProcessing: boolean;
  currentImage: string | null;
}
