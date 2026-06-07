import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './HomePage'
import ListPage from './ListPage'
import './App.css'

// This component just decides which screen to show based on the URL.
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* "/" shows the home page where you create a list. */}
        <Route path="/" element={<HomePage />} />
        {/* "/list/:id" shows one list. :id is the list's id from the URL. */}
        <Route path="/list/:id" element={<ListPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
