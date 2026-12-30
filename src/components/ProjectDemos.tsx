'use client'

import BepKopruDemo from '../demos/BepKopruDemo'
import FissioDemo from '../demos/FissioDemo'
import MuhurdarDemo from '../demos/MuhurdarDemo'
import NotchDemo from '../demos/NotchDemo'
import ServerhelmDemo from '../demos/ServerhelmDemo'
import SezgenDemo from '../demos/SezgenDemo'
import SkopDemo from '../demos/SkopDemo'
import YankiDemo from '../demos/YankiDemo'
import type { DemoProps } from '../demos/shared'
import type { Project } from '../portfolio'

const demos = { fissio: FissioDemo, yanki: YankiDemo, sezgen: SezgenDemo, 'inu-skop': SkopDemo, 'bep-kopru': BepKopruDemo, muhurdar: MuhurdarDemo, notchglow: NotchDemo, serverhelm: ServerhelmDemo }

export default function ProjectDemo({ id, ...props }: DemoProps & { id: NonNullable<Project['demo']>['id'] }) {
  const Demo = demos[id]
  // Some state holds text, so a new language starts over.
  return <Demo key={props.language} {...props}/>
}
