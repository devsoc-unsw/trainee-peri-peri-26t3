import { Route, Routes } from 'react-router'

import Admin from './pages/Admin.tsx'
import Booth from './pages/Booth.tsx'
import Join from './pages/Join.tsx'
import Leaderboard from './pages/Leaderboard.tsx'
import Play from './pages/Play.tsx'
import Result from './pages/Result.tsx'
import Title from './pages/Title.tsx'

// Every page in the app. To add one: make a file in pages/ and add a <Route> here.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Title />} />
      <Route path="/join" element={<Join />} />
      <Route path="/play" element={<Play />} />
      <Route path="/result" element={<Result />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/booth" element={<Booth />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  )
}
