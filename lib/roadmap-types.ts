export type RoadmapStage = 'live' | 'beta' | 'dev' | 'planned'

export type RoadmapArea = 'gameplay' | 'client' | 'world' | 'economy' | 'community' | 'tools'

export interface RoadmapItem {
  id: string
  title: string
  stage: RoadmapStage
  area: RoadmapArea
  summary: string
  image?: { src: string; alt: string; width: number; height: number }
  highlights?: string[]
  remaining?: string[]
}
