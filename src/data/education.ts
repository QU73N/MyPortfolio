import type { ImageSource } from '../components/Picture'

import plvAvif from '../assets/plv-campus-background-image.avif'
import plvWebp from '../assets/plv-campus-background-image.webp'
import plvJpg from '../assets/plv-campus-background-image.jpg'

import stiAvif from '../assets/global.avif'
import stiWebp from '../assets/global.webp'
import stiJpg from '../assets/global.jpg'

export type Education = {
  id: string
  name: string
  fullName: string
  detail: string
  period: string
  /** Every format worth shipping, plus the fallback's real intrinsic size. */
  image: ImageSource
}

export const education: readonly Education[] = [
  {
    id: 'plv',
    name: 'PLV',
    fullName: 'Pamantasan ng Lungsod ng Valenzuela',
    detail: 'Quality Education · Competitive Learning · Academic Excellence',
    period: 'Present',
    image: {
      avif: plvAvif,
      webp: plvWebp,
      src: plvJpg,
      width: 590,
      height: 332,
    },
  },
  {
    id: 'sti',
    name: 'STI College',
    fullName: 'STI College Meycauayan',
    detail: 'Technology and Innovation · Business and IT foundations',
    period: 'Senior High',
    image: {
      avif: stiAvif,
      webp: stiWebp,
      src: stiJpg,
      width: 1000,
      height: 688,
    },
  },
] as const

export const interests: readonly string[] = [
  'Programming',
  'Design',
  'Problem solving',
  'Video editing',
  'Music',
] as const
