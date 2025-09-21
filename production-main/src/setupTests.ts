// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import React from 'react';

// Mock pour les animations Framer Motion
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => React.createElement('div', props, children),
  },
  AnimatePresence: ({ children }: any) => children,
}));

// Mock pour les icônes Lucide React
jest.mock('lucide-react', () => ({
  Mic: () => React.createElement('div', { 'data-testid': 'mic-icon' }, 'Mic'),
  MicOff: () => React.createElement('div', { 'data-testid': 'mic-off-icon' }, 'MicOff'),
  Upload: () => React.createElement('div', { 'data-testid': 'upload-icon' }, 'Upload'),
  Brain: () => React.createElement('div', { 'data-testid': 'brain-icon' }, 'Brain'),
  Image: () => React.createElement('div', { 'data-testid': 'image-icon' }, 'Image'),
  Save: () => React.createElement('div', { 'data-testid': 'save-icon' }, 'Save'),
  RefreshCw: () => React.createElement('div', { 'data-testid': 'refresh-icon' }, 'RefreshCw'),
  History: () => React.createElement('div', { 'data-testid': 'history-icon' }, 'History'),
  Trash2: () => React.createElement('div', { 'data-testid': 'trash-icon' }, 'Trash2'),
  Eye: () => React.createElement('div', { 'data-testid': 'eye-icon' }, 'Eye'),
  Calendar: () => React.createElement('div', { 'data-testid': 'calendar-icon' }, 'Calendar'),
  User: () => React.createElement('div', { 'data-testid': 'user-icon' }, 'User'),
  Lock: () => React.createElement('div', { 'data-testid': 'lock-icon' }, 'Lock'),
  Mail: () => React.createElement('div', { 'data-testid': 'mail-icon' }, 'Mail'),
  LogIn: () => React.createElement('div', { 'data-testid': 'login-icon' }, 'LogIn'),
  UserPlus: () => React.createElement('div', { 'data-testid': 'user-plus-icon' }, 'UserPlus'),
  LogOut: () => React.createElement('div', { 'data-testid': 'logout-icon' }, 'LogOut'),
  Square: () => React.createElement('div', { 'data-testid': 'square-icon' }, 'Square'),
  Play: () => React.createElement('div', { 'data-testid': 'play-icon' }, 'Play'),
  Pause: () => React.createElement('div', { 'data-testid': 'pause-icon' }, 'Pause'),
}));

// Configuration globale pour les tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  key: jest.fn(),
  length: 0
};
global.localStorage = localStorageMock;

// Mock fetch
global.fetch = jest.fn();

// Mock Audio APIs
Object.defineProperty(window, 'MediaRecorder', {
  writable: true,
  value: jest.fn().mockImplementation(() => ({
    start: jest.fn(),
    stop: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    state: 'inactive'
  }))
});

Object.defineProperty(window, 'navigator', {
  writable: true,
  value: {
    mediaDevices: {
      getUserMedia: jest.fn().mockResolvedValue({
        getTracks: () => [{ stop: jest.fn() }]
      })
    }
  }
});

// Mock Canvas API
Object.defineProperty(window, 'HTMLCanvasElement', {
  writable: true,
  value: {
    prototype: {
      getContext: jest.fn(() => ({
        drawImage: jest.fn(),
        fillRect: jest.fn(),
        fillText: jest.fn(),
        setFillStyle: jest.fn(),
        setFont: jest.fn()
      })),
      toDataURL: jest.fn(() => 'data:image/png;base64,mock')
    }
  }
});

// Mock Image constructor
global.Image = jest.fn().mockImplementation(() => ({
  src: '',
  onload: jest.fn(),
  onerror: jest.fn(),
  width: 100,
  height: 100,
  complete: true,
  naturalWidth: 100,
  naturalHeight: 100
})) as any;

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Mock environment variables
process.env.REACT_APP_ASSEMBLY_AI_API_KEY = 'test-assembly-key';
process.env.REACT_APP_MISTRAL_API_KEY = 'test-mistral-key';
process.env.REACT_APP_STABILITY_API_KEY = 'test-stability-key';
process.env.REACT_APP_HUGGING_FACE_API_KEY = 'test-hugging-face-key';
process.env.REACT_APP_ASSEMBLY_AI_ENABLED = 'true';
process.env.REACT_APP_MISTRAL_ENABLED = 'true';
process.env.REACT_APP_STABILITY_ENABLED = 'true';
process.env.REACT_APP_HUGGING_FACE_ENABLED = 'true';
process.env.REACT_APP_DEMO_MODE = 'false';
