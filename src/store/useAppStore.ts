import { create } from 'zustand';

export interface Message {
  id: string;
  content: string;
  type: 'text' | 'image' | 'drawing' | 'voice';
  sender: 'me' | 'other';
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  imageUrl?: string;
  audioUrl?: string;
  transcript?: string;
  translation?: string;
  disappearsAt?: Date;
}

export interface Contact {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'typing';
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount: number;
  isMuted?: boolean;
  disappearingMessages?: number | null; // seconds
}

export interface Folder {
  id: string;
  name: string;
  icon: string;
  color: string;
  chatIds: string[];
}

export interface ContactRequest {
  id: string;
  fromName: string;
  fromAvatar: string;
  timestamp: Date;
  status: 'pending' | 'accepted' | 'declined';
}

interface AppState {
  // Theme
  isDark: boolean;
  toggleTheme: () => void;

  // Auth
  isAuthenticated: boolean;
  phoneNumber: string;
  userName: string;
  userAvatar: string;
  userStatus: string;
  setAuth: (phone: string) => void;
  logout: () => void;
  updateProfile: (name: string, avatar: string, status: string) => void;

  // Contacts
  contacts: Contact[];
  addContact: (contact: Contact) => void;
  removeContact: (id: string) => void;
  updateContact: (id: string, updates: Partial<Contact>) => void;

  // Messages
  messages: Record<string, Message[]>;
  addMessage: (contactId: string, message: Message) => void;

  // Folders
  folders: Folder[];
  addFolder: (folder: Folder) => void;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  addChatToFolder: (folderId: string, chatId: string) => void;
  removeChatFromFolder: (folderId: string, chatId: string) => void;

  // Contact Requests
  contactRequests: ContactRequest[];
  addContactRequest: (request: ContactRequest) => void;
  updateContactRequest: (id: string, status: 'accepted' | 'declined') => void;

  // QR Code
  myCode: string;
  refreshCode: () => void;
}

const generateCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const useAppStore = create<AppState>((set, get) => ({
  // Theme
  isDark: false,
  toggleTheme: () => {
    const newIsDark = !get().isDark;
    set({ isDark: newIsDark });
    if (newIsDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  // Auth
  isAuthenticated: false,
  phoneNumber: '',
  userName: 'User',
  userAvatar: '',
  userStatus: 'Hey there! I am using PriviaChat',
  setAuth: (phone) => set({ isAuthenticated: true, phoneNumber: phone }),
  logout: () => set({ isAuthenticated: false, phoneNumber: '' }),
  updateProfile: (name, avatar, status) => set({ userName: name, userAvatar: avatar, userStatus: status }),

  // Contacts
  contacts: [
    {
      id: '1',
      name: 'Alice Chen',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
      status: 'online',
      lastMessage: 'See you tomorrow!',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 5),
      unreadCount: 2,
    },
    {
      id: '2',
      name: 'Bob Smith',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
      status: 'offline',
      lastMessage: 'Thanks for the help!',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 60),
      unreadCount: 0,
    },
    {
      id: '3',
      name: 'Carol White',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carol',
      status: 'typing',
      lastMessage: 'That sounds great!',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 30),
      unreadCount: 1,
    },
  ],
  addContact: (contact) => set((state) => ({ contacts: [...state.contacts, contact] })),
  removeContact: (id) => set((state) => ({ contacts: state.contacts.filter((c) => c.id !== id) })),
  updateContact: (id, updates) =>
    set((state) => ({
      contacts: state.contacts.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),

  // Messages
  messages: {
    '1': [
      { id: '1', content: 'Hey! How are you?', type: 'text', sender: 'other', timestamp: new Date(Date.now() - 1000 * 60 * 10), status: 'read' },
      { id: '2', content: "I'm doing great! Just finished my project.", type: 'text', sender: 'me', timestamp: new Date(Date.now() - 1000 * 60 * 8), status: 'read' },
      { id: '3', content: "That's awesome! We should celebrate!", type: 'text', sender: 'other', timestamp: new Date(Date.now() - 1000 * 60 * 6), status: 'read' },
      { id: '4', content: 'See you tomorrow!', type: 'text', sender: 'other', timestamp: new Date(Date.now() - 1000 * 60 * 5), status: 'read' },
    ],
    '2': [
      { id: '1', content: 'Can you help me with this?', type: 'text', sender: 'other', timestamp: new Date(Date.now() - 1000 * 60 * 120), status: 'read' },
      { id: '2', content: 'Sure! What do you need?', type: 'text', sender: 'me', timestamp: new Date(Date.now() - 1000 * 60 * 115), status: 'read' },
      { id: '3', content: 'Thanks for the help!', type: 'text', sender: 'other', timestamp: new Date(Date.now() - 1000 * 60 * 60), status: 'read' },
    ],
    '3': [
      { id: '1', content: 'Want to grab coffee?', type: 'text', sender: 'me', timestamp: new Date(Date.now() - 1000 * 60 * 45), status: 'read' },
      { id: '2', content: 'That sounds great!', type: 'text', sender: 'other', timestamp: new Date(Date.now() - 1000 * 60 * 30), status: 'read' },
    ],
  },
  addMessage: (contactId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [contactId]: [...(state.messages[contactId] || []), message],
      },
    })),

  // Folders
  folders: [
    { id: '1', name: 'Work', icon: '💼', color: '#3B82F6', chatIds: ['2'] },
    { id: '2', name: 'Friends', icon: '🎉', color: '#10B981', chatIds: ['1', '3'] },
    { id: '3', name: 'Family', icon: '🏠', color: '#F59E0B', chatIds: [] },
  ],
  addFolder: (folder) => set((state) => ({ folders: [...state.folders, folder] })),
  updateFolder: (id, updates) =>
    set((state) => ({
      folders: state.folders.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    })),
  deleteFolder: (id) => set((state) => ({ folders: state.folders.filter((f) => f.id !== id) })),
  addChatToFolder: (folderId, chatId) =>
    set((state) => ({
      folders: state.folders.map((f) =>
        f.id === folderId && !f.chatIds.includes(chatId)
          ? { ...f, chatIds: [...f.chatIds, chatId] }
          : f
      ),
    })),
  removeChatFromFolder: (folderId, chatId) =>
    set((state) => ({
      folders: state.folders.map((f) =>
        f.id === folderId ? { ...f, chatIds: f.chatIds.filter((id) => id !== chatId) } : f
      ),
    })),

  // Contact Requests
  contactRequests: [
    {
      id: '1',
      fromName: 'David Lee',
      fromAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      status: 'pending',
    },
  ],
  addContactRequest: (request) => set((state) => ({ contactRequests: [...state.contactRequests, request] })),
  updateContactRequest: (id, status) =>
    set((state) => ({
      contactRequests: state.contactRequests.map((r) => (r.id === id ? { ...r, status } : r)),
    })),

  // QR Code
  myCode: generateCode(),
  refreshCode: () => set({ myCode: generateCode() }),
}));
