
import React, { useState, useRef } from 'react';
import { SendIcon } from './icons/SendIcon';
import { AttachmentIcon } from './icons/AttachmentIcon';
import { CloseIcon } from './icons/CloseIcon';

interface ChatInputProps {
  onSendMessage: (input: string) => void;
  isLoading: boolean;
  file: File | null;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading, file, onFileChange, onRemoveFile }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() || file) {
      onSendMessage(input);
      setInput('');
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as unknown as React.FormEvent);
    }
  };
  
  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="p-4 bg-gray-900/50 border-t border-gray-700/50 shrink-0">
        {file && (
            <div className="relative max-w-4xl mx-auto mb-2 w-fit">
                <img src={URL.createObjectURL(file)} alt="Preview" className="h-20 w-auto rounded-lg object-cover" />
                <button 
                    onClick={onRemoveFile}
                    className="absolute -top-2 -right-2 bg-gray-700 rounded-full p-0.5 text-white hover:bg-gray-600 transition-colors"
                    aria-label="Remove image"
                >
                    <CloseIcon className="w-4 h-4" />
                </button>
            </div>
        )}
      <form onSubmit={handleSubmit} className="flex items-end space-x-3 max-w-4xl mx-auto">
        <input 
            type="file"
            ref={fileInputRef}
            onChange={onFileChange}
            accept="image/*"
            className="hidden"
        />
        <button
            type="button"
            onClick={handleAttachmentClick}
            disabled={isLoading}
            className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-gray-800 rounded-full text-gray-400 disabled:opacity-50 hover:bg-gray-700 transition-colors duration-200"
            aria-label="Attach file"
        >
            <AttachmentIcon className="w-6 h-6" />
        </button>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Type your message here, or attach an image..."
          rows={1}
          className="flex-1 p-3 bg-gray-800 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none self-center"
          disabled={isLoading}
          style={{ height: '48px' }} // Match button height
        />
        <button
          type="submit"
          disabled={isLoading || (!input.trim() && !file)}
          className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-blue-600 rounded-full text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors duration-200"
        >
          <SendIcon className="w-6 h-6" />
        </button>
      </form>
    </div>
  );
};