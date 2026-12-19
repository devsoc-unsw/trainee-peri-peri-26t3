import { Link } from 'react-router'

import CaveScreen, { CaveTitle } from '../components/CaveScreen.tsx'
import NicknameDialogue from '../components/NicknameDialogue.tsx'

export default function Join() {
  return (
    <CaveScreen action={<Link className="cave-detail underline underline-offset-4" to="/leaderboard">Leaderboard</Link>}>
      <CaveTitle>What’s your name?</CaveTitle>
      <NicknameDialogue />
    </CaveScreen>
  )
}
