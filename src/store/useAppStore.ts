import { create } from 'zustand';

export interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

export interface FileData {
  name: string;
  size: number;
  type: string;
  url: string;
}

export interface ScheduledMessage {
  id: string;
  content: string;
  scheduledFor: Date;
  chatId: string;
  chatName?: string;
  fileData?: FileData;
}

export interface EditHistoryEntry {
  content: string;
  editedAt: Date;
}

export interface Message {
  id: string;
  content: string;
  type: 'text' | 'image' | 'drawing' | 'voice' | 'file';
  sender: 'me' | 'other';
  senderId?: string; // For group messages
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read' | 'scheduled';
  imageUrl?: string;
  audioUrl?: string;
  waveformData?: number[]; // For voice message visualization
  transcript?: string;
  translation?: string;
  disappearsAt?: Date;
  reactions?: Reaction[];
  replyTo?: Message; // For reply feature
  seenBy?: string[]; // User IDs who have seen this message
  isPinned?: boolean; // For pinned messages
  fileData?: FileData; // For file attachments
  scheduledFor?: Date; // For scheduled messages
  isEdited?: boolean; // Whether message has been edited
  editHistory?: EditHistoryEntry[]; // Previous versions of the message
  isDeleted?: boolean; // Whether message was deleted for everyone
  deletedAt?: Date; // When the message was deleted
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
  isEncrypted?: boolean;
}

export interface GroupChat {
  id: string;
  name: string;
  avatar?: string;
  memberIds: string[];
  createdAt: Date;
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount: number;
  isEncrypted?: boolean;
  typingUserIds?: string[]; // User IDs currently typing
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
  markMessageSeen: (chatId: string, messageId: string, userId: string) => void;
  setGroupTyping: (groupId: string, userId: string, isTyping: boolean) => void;
  togglePinMessage: (chatId: string, messageId: string) => void;
  addReaction: (contactId: string, messageId: string, emoji: string) => void;
  editMessage: (chatId: string, messageId: string, newContent: string) => void;
  deleteMessageForMe: (chatId: string, messageId: string) => void;
  deleteMessageForEveryone: (chatId: string, messageId: string) => void;
  setContactTyping: (contactId: string, isTyping: boolean) => void;

  // Scheduled Messages
  scheduledMessages: ScheduledMessage[];
  addScheduledMessage: (message: ScheduledMessage) => void;
  removeScheduledMessage: (id: string) => void;
  sendScheduledMessage: (id: string) => void;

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

  // Groups
  groups: GroupChat[];
  addGroup: (group: GroupChat) => void;
  updateGroup: (id: string, updates: Partial<GroupChat>) => void;
  deleteGroup: (id: string) => void;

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
  markMessageSeen: (chatId, messageId, userId) =>
    set((state) => {
      const chatMessages = state.messages[chatId] || [];
      return {
        messages: {
          ...state.messages,
          [chatId]: chatMessages.map((msg) =>
            msg.id === messageId
              ? { ...msg, seenBy: [...(msg.seenBy || []), userId].filter((v, i, a) => a.indexOf(v) === i) }
              : msg
          ),
        },
      };
    }),
  setGroupTyping: (groupId, userId, isTyping) =>
    set((state) => ({
      groups: state.groups.map((g) => {
        if (g.id !== groupId) return g;
        const currentTyping = g.typingUserIds || [];
        if (isTyping && !currentTyping.includes(userId)) {
          return { ...g, typingUserIds: [...currentTyping, userId] };
        } else if (!isTyping) {
          return { ...g, typingUserIds: currentTyping.filter((id) => id !== userId) };
        }
        return g;
      }),
    })),
  togglePinMessage: (chatId, messageId) =>
    set((state) => {
      const chatMessages = state.messages[chatId] || [];
      return {
        messages: {
          ...state.messages,
          [chatId]: chatMessages.map((msg) =>
            msg.id === messageId ? { ...msg, isPinned: !msg.isPinned } : msg
          ),
        },
      };
    }),
  addReaction: (contactId, messageId, emoji) =>
    set((state) => {
      const chatMessages = state.messages[contactId] || [];
      return {
        messages: {
          ...state.messages,
          [contactId]: chatMessages.map((msg) => {
            if (msg.id !== messageId) return msg;
            const reactions = msg.reactions || [];
            const existingIdx = reactions.findIndex((r) => r.emoji === emoji);
            if (existingIdx >= 0) {
              const existing = reactions[existingIdx];
              if (existing.reacted) {
                // Remove reaction
                if (existing.count === 1) {
                  return { ...msg, reactions: reactions.filter((_, i) => i !== existingIdx) };
                }
                return {
                  ...msg,
                  reactions: reactions.map((r, i) =>
                    i === existingIdx ? { ...r, count: r.count - 1, reacted: false } : r
                  ),
                };
              } else {
                // Add reaction
                return {
                  ...msg,
                  reactions: reactions.map((r, i) =>
                    i === existingIdx ? { ...r, count: r.count + 1, reacted: true } : r
                  ),
                };
              }
            }
            // New reaction
            return { ...msg, reactions: [...reactions, { emoji, count: 1, reacted: true }] };
          }),
        },
      };
    }),
  editMessage: (chatId, messageId, newContent) =>
    set((state) => {
      const chatMessages = state.messages[chatId] || [];
      return {
        messages: {
          ...state.messages,
          [chatId]: chatMessages.map((msg) => {
            if (msg.id !== messageId) return msg;
            const previousHistory = msg.editHistory || [];
            return {
              ...msg,
              content: newContent,
              isEdited: true,
              editHistory: [
                { content: msg.content, editedAt: new Date() },
                ...previousHistory,
              ],
            };
          }),
        },
      };
    }),
  deleteMessageForMe: (chatId, messageId) =>
    set((state) => {
      const chatMessages = state.messages[chatId] || [];
      return {
        messages: {
          ...state.messages,
          [chatId]: chatMessages.filter((msg) => msg.id !== messageId),
        },
      };
    }),
  deleteMessageForEveryone: (chatId, messageId) =>
    set((state) => {
      const chatMessages = state.messages[chatId] || [];
      return {
        messages: {
          ...state.messages,
          [chatId]: chatMessages.map((msg) =>
            msg.id === messageId
              ? {
                  ...msg,
                  isDeleted: true,
                  deletedAt: new Date(),
                  content: 'This message was deleted',
                  imageUrl: undefined,
                  audioUrl: undefined,
                  fileData: undefined,
                  reactions: [],
                }
              : msg
          ),
        },
      };
    }),
  setContactTyping: (contactId, isTyping) =>
    set((state) => ({
      contacts: state.contacts.map((c) =>
        c.id === contactId ? { ...c, status: isTyping ? 'typing' : 'online' } : c
      ),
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

  // Groups
  groups: [
    {
      id: 'g1',
      name: 'Project Team',
      memberIds: ['1', '2', '3'],
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
      lastMessage: 'Meeting tomorrow at 10am',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 120),
      unreadCount: 3,
      isEncrypted: true,
    },
  ],
  addGroup: (group) => set((state) => ({ groups: [...state.groups, group] })),
  updateGroup: (id, updates) =>
    set((state) => ({
      groups: state.groups.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    })),
  deleteGroup: (id) => set((state) => ({ groups: state.groups.filter((g) => g.id !== id) })),

  // QR Code
  myCode: generateCode(),
  refreshCode: () => set({ myCode: generateCode() }),

  // Scheduled Messages
  scheduledMessages: [],
  addScheduledMessage: (message) => set((state) => ({ 
    scheduledMessages: [...state.scheduledMessages, message] 
  })),
  removeScheduledMessage: (id) => set((state) => ({ 
    scheduledMessages: state.scheduledMessages.filter((m) => m.id !== id) 
  })),
  sendScheduledMessage: (id) => {
    const state = get();
    const scheduled = state.scheduledMessages.find((m) => m.id === id);
    if (!scheduled) return;
    
    const newMessage: Message = {
      id: Date.now().toString(),
      content: scheduled.content,
      type: scheduled.fileData ? 'file' : 'text',
      sender: 'me',
      timestamp: new Date(),
      status: 'sent',
      fileData: scheduled.fileData,
    };
    
    set((state) => ({
      messages: {
        ...state.messages,
        [scheduled.chatId]: [...(state.messages[scheduled.chatId] || []), newMessage],
      },
      scheduledMessages: state.scheduledMessages.filter((m) => m.id !== id),
    }));
  },
}));
