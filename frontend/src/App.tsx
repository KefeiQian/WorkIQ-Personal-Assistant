import { ChatProvider } from './context/ChatContext'
import { Sidebar } from './components/Sidebar'
import { ChatView } from './components/ChatView'

function App() {
  return (
    <ChatProvider>
      <div className="h-screen flex bg-[#0a0a0f]">
        <Sidebar />
        <ChatView />
      </div>
    </ChatProvider>
  )
}

export default App
