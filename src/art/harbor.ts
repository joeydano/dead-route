import type { Station } from '../simulation.ts'
import { lightTower } from './beacon.ts'
import type { SetPiece } from './film.ts'
import { pumpGallery } from './pump.ts'
import { stationTexture } from './station.ts'
import { tideOffice } from './tide.ts'
import { sortingVault } from './vault.ts'

const stops: Record<Station, () => SetPiece> = {
  1: () => ({ ground: stationTexture(), strips: [] }),
  2: tideOffice,
  3: pumpGallery,
  4: sortingVault,
  5: lightTower,
}

export function harbor(id: Station) {
  return stops[id]()
}
