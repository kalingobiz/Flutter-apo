import { render, screen } from '@testing-library/react';
import App from './App';

// Mock the hooks to avoid API calls during testing
jest.mock('./hooks/useTasks', () => ({
  useTasks: () => ({
    tasks: [],
    loading: false,
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
    refreshTasks: jest.fn()
  })
}));

jest.mock('./hooks/useCategories', () => ({
  useCategories: () => ({
    categories: [],
    loading: false
  })
}));

test('renders TaskFlow header', () => {
  render(<App />);
  const headerElement = screen.getByText(/TaskFlow/i);
  expect(headerElement).toBeInTheDocument();
});

test('renders navigation tabs', () => {
  render(<App />);
  const dashboardTab = screen.getByText(/Dashboard/i);
  const tasksTab = screen.getByText(/Tasks/i);
  
  expect(dashboardTab).toBeInTheDocument();
  expect(tasksTab).toBeInTheDocument();
});

test('renders add task button', () => {
  render(<App />);
  const addButton = screen.getByText(/Add Task/i);
  expect(addButton).toBeInTheDocument();
});