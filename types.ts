
export interface DigitalContent {
  pages: DigitalPage[];
}

export interface DigitalPage {
  id: string;
  backgroundColor: string;
  blocks: DigitalBlock[];
}

export interface DigitalBlock {
  id: string;
  type: 'heading' | 'text' | 'image' | 'highlight' | 'html';
  content: string;
  style?: {
    color?: string;
    fontSize?: string;
    textAlign?: 'left' | 'center' | 'right';
    fontWeight?: string;
    padding?: string;
    marginTop?: string;
    borderRadius?: string;
    backgroundColor?: string;
  };
}

export interface MultimediaItem {
  id: string;
  title: string;
  url: string;
  type: 'audio' | 'video' | 'infographic' | 'pdf';
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex?: number;
  answer?: string;
  explanation?: string;
}

export interface QuizGroup {
  id: string;
  title: string;
  questions: QuizQuestion[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

export interface FlashcardGroup {
  id: string;
  title: string;
  cards: Flashcard[];
}

export interface BookSummary {
  id: string;
  title: string;
  author: string;
  pages: number;
  creator: Creator;
  price: number;
  rating: number;
  sales: number;
  thumbnail: string;
  images: string[];
  description: string;
  category: string;
  reviews?: Review[];
  sampleContent?: string;
  fullContent?: string;
  previewPdfUrl?: string; 
  fullPdfUrl?: string;    
  imagePages?: string[];  
  previewImagePages?: string[]; 
  digitalContent?: DigitalContent; 
  
  // New titled multimedia and interactive content
  audioItems?: MultimediaItem[];
  videoItems?: MultimediaItem[];
  infographicItems?: MultimediaItem[];
  quizGroups?: QuizGroup[];
  flashcardGroups?: FlashcardGroup[];
  
  // Legacy support (optional)
  audioUrl?: string;
  videoUrl?: string;
  infographicUrl?: string;
  flashcards?: Flashcard[];
  quiz?: QuizQuestion[];
  chatContext?: string;
}

export interface Review {
  id: string;
  user: string;
  avatar: string;
  rating: number;
  date: string;
  content: string;
}

export interface Creator {
  id: string;
  name: string;
  role: string;
  avatar: string;
  followers: string;
  summariesCount: number;
  likes: string;
  bio: string;
}

export interface CartItem {
  id: string; 
  summary: BookSummary;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'admin' | 'student' | 'author';
  isAnonymous?: boolean;
  bio?: string;
  socialLinks?: {
    website?: string;
    instagram?: string;
    dribbble?: string;
  };
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  time: string;
}

export interface Conversation {
  id: string;
  participants: string[]; // User IDs
  lastMessage: string;
  time: string;
  unread: boolean;
  participantName: string;
  participantAvatar: string;
}

export interface PaymentMethod {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  isDefault: boolean;
  iconType: 'image' | 'icon';
  iconValue: string;
}

export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface PaymentRequest {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  summaryIds: string[];
  totalAmount: number;
  paymentMethod: 'bkash';
  transactionId: string;
  senderNumber: string;
  status: PaymentStatus;
  createdAt: any; // Firestore Timestamp
  updatedAt?: any;
}
