import { useEffect } from 'react'
import { Link } from 'react-router'

import { ApiError, api } from '../api.ts'
import bigfoot from '../assets/bigfoot.png'
import caveScroller from '../assets/cave-scroller.png'
import { clearIdentity, getIdentity } from '../identity.ts'

export default function Title() {
  useEffect(() => {
    if (!getIdentity()) return
    // A stale token (e.g. the database was reset) means this device starts again.
    api('/players/me').catch((error) => {
      if (error instanceof ApiError && error.status === 401) clearIdentity()
    })
  }, [])

  return (
    <main
      className="pixelated cave-pan relative h-dvh overflow-hidden bg-[#170d2b] bg-repeat-x"
      style={{ backgroundImage: `url(${caveScroller})`, backgroundSize: 'auto 100%' }}
    >
      <div className="absolute bottom-[9%] left-1/2 h-[6dvh] w-[60vw] -translate-x-1/2 bg-[radial-gradient(closest-side,#00000088,transparent)] kiosk:w-[26vw]" />
      <div className="absolute inset-x-0 bottom-[11%] flex justify-center">
        <img src={bigfoot} alt="Cave monster" className="pixelated stomp h-[27dvh] kiosk:h-[30dvh]" />
      </div>

      <div className="absolute inset-0 flex flex-col items-center px-[22px] pt-[16dvh] kiosk:pt-[12dvh]">
        <h1 className="font-pixel text-[clamp(28px,11vw,60px)] leading-none tracking-[0.02em] text-[#ffc65c] [text-shadow:0_4px_0_#b45309,4px_4px_0_#000,-3px_-3px_0_#000,3px_-3px_0_#000,-3px_4px_0_#000,0_10px_0_#000] kiosk:text-[clamp(40px,9vw,96px)]">
          DEVDASH
        </h1>
        <div className="mt-[10dvh] flex w-[min(300px,82%)] flex-col gap-3.5 kiosk:mt-[8dvh] kiosk:w-auto kiosk:flex-row kiosk:gap-[22px]">
          <Link
            to="/play"
            className="font-pixel flex min-h-[72px] items-center justify-center rounded-[10px] border-[3px] border-black bg-[#ffc65c] text-xl text-[#2a1600] shadow-[inset_0_-6px_0_#d98a1f,0_6px_0_#000] active:translate-y-1 active:shadow-[0_2px_0_#000] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white kiosk:min-w-[230px]"
          >
            PLAY
          </Link>
          <Link
            to="/leaderboard"
            className="font-pixel flex min-h-[62px] items-center justify-center rounded-[10px] border-[3px] border-black bg-[#33205a] text-[13px] text-[#f1eaff] shadow-[inset_0_-6px_0_#22143f,inset_0_0_0_2px_#6a4bb0,0_6px_0_#000] active:translate-y-1 active:shadow-[0_2px_0_#000] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white kiosk:min-w-[230px]"
          >
            LEADERBOARD
          </Link>
        </div>
      </div>
    </main>
  )
}
