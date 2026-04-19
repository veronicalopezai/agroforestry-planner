export type PermacultureLayer =
  | 'canopy'
  | 'sub-canopy'
  | 'shrub'
  | 'ground-cover'
  | 'root'
  | 'climber'
  | 'fungi-mulch';

export type GuildFunction =
  | 'nitrogen-fixer'
  | 'dynamic-accumulator'
  | 'pollinator-attractor'
  | 'pest-repellent'
  | 'mulch-provider'
  | 'food-producer'
  | 'soil-builder'
  | 'windbreak';

export interface GuildMember {
  commonName: string;
  layer: PermacultureLayer;
  functions: GuildFunction[];
  // Tree-to-tree companions (may appear in the species DB)
  treeCompanions: string[];
  // Herbs, perennials, ground covers to plant underneath
  understoryCompanions: string[];
  incompatible: string[];
  notes: string;
}

export interface PlantGuild {
  name: string;
  description: string;
  centerpieceName: string;
  members: GuildMember[];
}
