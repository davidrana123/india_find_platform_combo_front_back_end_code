# Quick Response - React Chat App with Todo List

A modern React application featuring a chat interface and todo list management, built with Redux Toolkit and styled with Tailwind CSS.

## Features

### Chat Interface
- Send and display messages in real-time
- Delete messages
- Timestamp for each message
- Auto-scroll to latest messages
- Message counter

### Todo List (CRUD Operations)
- **Create**: Add new todos with a simple form
- **Read**: View all todos with their status
- **Update**: Edit todo text inline
- **Delete**: Remove todos
- Toggle completion status
- Statistics showing total, completed, and pending todos

## Tech Stack

- **React** - UI library
- **Redux Toolkit** - State management
- **React-Redux** - Redux bindings for React
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Fast build tool and dev server

## Project Structure

```
quick-response/
├── src/
│   ├── components/
│   │   ├── ChatInterface.jsx    # Chat UI component
│   │   └── TodoList.jsx          # Todo CRUD component
│   ├── store/
│   │   ├── store.js              # Redux store configuration
│   │   ├── todosSlice.js         # Todos state management
│   │   └── messagesSlice.js      # Messages state management
│   ├── App.jsx                   # Main app component
│   ├── main.jsx                  # Entry point with Redux Provider
│   └── index.css                 # Tailwind CSS imports
├── tailwind.config.js            # Tailwind configuration
├── postcss.config.js             # PostCSS configuration
└── package.json                  # Dependencies
```

## Installation & Setup

1. Navigate to the project directory:
```bash
cd "c:\Personal Project\quick-response"
```

2. Dependencies are already installed, but if needed:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit the URL shown in the terminal (usually `http://localhost:5173`)

## Redux Store Structure

### Todos Slice
- **State**: `{ items: [], editingId: null }`
- **Actions**: 
  - `addTodo(text)` - Add new todo
  - `deleteTodo(id)` - Delete todo
  - `toggleTodo(id)` - Toggle completion status
  - `updateTodo({ id, text })` - Update todo text
  - `setEditingId(id)` - Set todo being edited

### Messages Slice
- **State**: `{ messages: [], currentUser: 'User' }`
- **Actions**:
  - `sendMessage(text)` - Send new message
  - `deleteMessage(id)` - Delete message

## Usage

### Chat Tab
1. Type your message in the input field at the bottom
2. Click "Send" or press Enter to send
3. View all messages in the scrollable area
4. Click "Delete" on any message to remove it

### Todo List Tab
1. Type a todo in the input field and click "Add"
2. Check the checkbox to mark as complete/incomplete
3. Click "Edit" to modify the todo text
4. Click "Delete" to remove the todo
5. View statistics at the bottom

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Customization

### Tailwind CSS
Edit `tailwind.config.js` to customize colors, spacing, and other design tokens.

### Redux Store
Add new slices in the `src/store/` directory and register them in `store.js`.

## License

MIT
