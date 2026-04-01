/**
 * Jest test setup file
 * 
 * Configures the test environment and provides global utilities.
 */

import { jest } from '@jest/globals';

let store = {};

const localStorageMock = {
  getItem: jest.fn((key) => {
    return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
  }),
  setItem: jest.fn((key, value) => {
    store[key] = String(value);
  }),
  removeItem: jest.fn((key) => {
    delete store[key];
  }),
  clear: jest.fn(() => {
    store = {};
  }),
};

global.localStorage = localStorageMock;

beforeEach(() => {
  store = {};
  jest.clearAllMocks();
});
