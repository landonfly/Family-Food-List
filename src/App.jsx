import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom'
import HomePage from './HomePage'
import ListPage from './ListPage'
import NotFoundPage from './NotFoundPage'
import './App.css'

// Wraps ListPage so that going from one list to another starts the page
// fresh (the "key" tells React it's a different list, so nothing left over
// from the previous one is shown).
function ListRoute() {
  const { id } = useParams()
  return <ListPage key={id} id={id} />
}

// This component just decides which screen to show based on the URL.
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* "/" shows the home page where you create a list. */}
        <Route path="/" element={<HomePage />} />
        {/* "/list/:id" shows one list. :id is the list's id from the URL. */}
        <Route path="/list/:id" element={<ListRoute />} />
        {/* Anything else shows a friendly "not found" page. */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
