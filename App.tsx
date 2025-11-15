
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { ModelSelector } from './components/ModelSelector';
import { ChatWindow } from './components/ChatWindow';
import { ChatInput } from './components/ChatInput';
import type { ChatMessage, AIModel } from './types';
import { MODELS } from './constants';
import { getChatResponse } from './services/geminiService';

const App: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState<AIModel>(MODELS[0]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem(`chat_history_${selectedModel.id}`);
      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      } else {
        setMessages([]);
      }
    } catch (e) {
      console.error("Failed to load chat history from localStorage", e);
      setMessages([]);
    }
    setError(null);
  }, [selectedModel]);

  useEffect(() => {
    // Don't save while loading or if there are no messages
    if (isLoading || messages.length === 0) return;

    try {
      const messagesToSave = messages.filter(msg => !msg.isLoading);
      localStorage.setItem(`chat_history_${selectedModel.id}`, JSON.stringify(messagesToSave));
    } catch (e) {
      console.error("Failed to save chat history to localStorage", e);
    }
  }, [messages, selectedModel, isLoading]);

  const handleClearHistory = useCallback(() => {
    setMessages([]);
    setError(null);
    try {
      localStorage.removeItem(`chat_history_${selectedModel.id}`);
    } catch (e) {
      console.error("Failed to clear chat history from localStorage", e);
    }
  }, [selectedModel.id]);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      if (selectedFile.size > 5 * 1024 * 1024) { // 5MB limit
        setError("File is too large. Please select a file under 5MB.");
        return;
      }
      setError(null);
      setFile(selectedFile);
    }
    // Clear the input value so the same file can be selected again
    event.target.value = '';
  };

  const handleRemoveFile = () => {
    setFile(null);
  };

  const handleSendMessage = useCallback(async (userInput: string) => {
    if ((!userInput.trim() && !file) || isLoading) return;

    setError(null);
    setIsLoading(true);

    let imageBase64: string | undefined = undefined;
    if (file) {
      try {
        imageBase64 = await blobToBase64(file);
      } catch (e) {
        setError("Failed to process the image file.");
        setIsLoading(false);
        setFile(null);
        return;
      }
    }

    const userMessage: ChatMessage = { role: 'user', content: userInput, image: imageBase64 };
    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setFile(null); // Clear file from input after adding to message list

    // Add a temporary loading message for the model
    setMessages(prev => [...prev, { role: 'model', content: '...', isLoading: true }]);

    try {
      const { response } = await getChatResponse(currentMessages, selectedModel);

      const modelMessage: ChatMessage = { role: 'model', content: response };
      
      // Replace the loading message with the actual response
      setMessages(prevMessages => {
        const newMessages = [...prevMessages];
        const loadingIndex = newMessages.findIndex(msg => msg.isLoading);
        if (loadingIndex !== -1) {
          newMessages[loadingIndex] = modelMessage;
        } else {
          // Fallback in case loading message wasn't found
          newMessages.push(modelMessage);
        }
        return newMessages;
      });

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Error: ${errorMessage}`);
      // Remove loading message on error
      setMessages(prevMessages => prevMessages.filter(msg => !msg.isLoading));
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, selectedModel, messages, file]);

  return (
    <div className="flex flex-col h-screen font-sans bg-gray-900 text-gray-100">
      <Header />
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
        <aside className="w-full md:w-64 lg:w-72 bg-gray-900/50 border-b md:border-b-0 md:border-r border-gray-700/50 p-4 shrink-0 flex flex-col">
          <ModelSelector
            models={MODELS}
            selectedModel={selectedModel}
            onSelectModel={setSelectedModel}
            onClearHistory={handleClearHistory}
          />
        </aside>
        <main className="flex-1 flex flex-col overflow-hidden">
          <ChatWindow messages={messages} model={selectedModel} onSendMessage={handleSendMessage} />
          {error && <div className="text-red-400 px-4 py-2 text-center text-sm">{error}</div>}
          <ChatInput
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            file={file}
            onFileChange={handleFileChange}
            onRemoveFile={handleRemoveFile}
          />
        </main>
      </div>
    </div>
  );
};

export default App;