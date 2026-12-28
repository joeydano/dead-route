import type { Station } from '../simulation.ts'
import { lightTower } from './beacon.ts'
import { clockGallery } from './clock.ts'
import type { SetPiece } from './film.ts'
import { mailHall } from './mail.ts'
import { recordsPress } from './press.ts'
import { pumpGallery } from './pump.ts'
import { mastRidge } from './ridge.ts'
import { stationTexture } from './station.ts'
import { tideOffice } from './tide.ts'
import { tramStop } from './tram.ts'
import { sortingVault } from './vault.ts'

const stops: Record<Station, () => SetPiece> = {
  1: () => ({ ground: stationTexture(), strips: [] }),
  2: tideOffice,
  3: pumpGallery,
  4: sortingVault,
  5: lightTower,
  6: mailHall,
  7: recordsPress,
  8: mastRidge,
  9: clockGallery,
  10: tramStop,
}

export function harbor(id: Station) {
  return stops[id]()
}
