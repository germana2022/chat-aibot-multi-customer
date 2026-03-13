import type { JSX } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import type { Conversation, Message } from '../../types/chat.types';
import { ConversationService } from '../../services/conversationService';
import { MessageService } from '../../services/messageService';
import { useAuth } from '../../contexts/AuthContext';
import { Sidebar } from '../../components/Sidebar/Sidebar';
import { ChatHeader } from '../../components/ChatHeader/ChatHeader';
import { MessageArea } from '../../components/MessageArea/MessageArea';
import { MessageInput } from '../../components/MessageInput/MessageInput';

export function ChatPage(): JSX.Element {
  const { userSession } = useAuth();
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Extract user info from session
  const userId = userSession?.user.id;
  const customerId = userSession?.user.customerId;

  // Load or create initial conversation
  useEffect(() => {
    if (!userId || !customerId) return;

    const initializeChat = async () => {
      try {
        setIsLoading(true);
        let activeConv = await ConversationService.getActiveConversation(userId, customerId);

        // If no active conversation, create one
        if (!activeConv) {
          activeConv = await ConversationService.createConversation(userId, customerId);
        }

        setCurrentConversation(activeConv);
        await loadMessages(activeConv.id);
        await loadConversations();
      } catch (error) {
        console.error('Failed to initialize chat:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeChat();
  }, [userId, customerId]);

  const loadMessages = async (conversationId: string) => {
    if (!customerId) return;
    const msgs = await MessageService.getMessages(conversationId, customerId);
    setMessages(msgs);
  };

  const loadConversations = async () => {
    if (!userId || !customerId) return;
    const convs = await ConversationService.getUserConversations(userId, customerId);
    setConversations(convs);
  };

  const handleSendMessage = async (content: string) => {
    if (!currentConversation || !userId || !customerId) return;

    try {
      // Add user message
      const userMessage = await MessageService.sendMessage(
        currentConversation.id, 
        userId, 
        customerId, 
        content
      );
      setMessages(prev => [...prev, userMessage]);

      // Auto-generate title from first message
      if (messages.length === 0) {
        await ConversationService.autoGenerateTitle(currentConversation.id, customerId);
        await loadConversations();
      }

      // Set loading state
      setIsLoadingResponse(true);

      // Get AI response
      const aiMessage = await MessageService.requestAIResponse(
        currentConversation.id, 
        userId, 
        customerId, 
        content
      );
      setMessages(prev => [...prev, aiMessage]);
      await loadConversations(); // Refresh to update timestamps
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsLoadingResponse(false);
    }
  };

  const handleNewConversation = async () => {
    if (!userId || !customerId) return;

    try {
      const newConv = await ConversationService.createConversation(userId, customerId);
      setCurrentConversation(newConv);
      setMessages([]);
      await loadConversations();
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  };

  const handleSelectConversation = async (conversationId: string) => {
    if (!userId || !customerId) return;

    try {
      const conv = await ConversationService.getConversation(conversationId);
      if (!conv) return;

      await ConversationService.setActiveConversation(conversationId, userId, customerId);
      setCurrentConversation(conv);
      await loadMessages(conversationId);
    } catch (error) {
      console.error('Failed to select conversation:', error);
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    if (!userId || !customerId) return;

    try {
      await ConversationService.deleteConversation(conversationId, customerId);
      await loadConversations();

      // If deleted current conversation, create a new one
      if (currentConversation?.id === conversationId) {
        await handleNewConversation();
      }
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        Loading chat...
      </div>
    );
  }

  return (
    <div class="chat-layout">
      <Sidebar 
        conversations={conversations}
        activeConversationId={currentConversation?.id}
        onNewChat={handleNewConversation}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
      />
      <main class="chat-main">
        <ChatHeader 
          title={currentConversation?.title || 'New Conversation'}
        />
        <MessageArea 
          messages={messages}
          isLoadingResponse={isLoadingResponse}
        />
        <MessageInput 
          onSend={handleSendMessage}
          disabled={isLoadingResponse}
        />
      </main>
    </div>
  );
}
