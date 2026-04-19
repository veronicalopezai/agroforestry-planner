import { useState, useEffect, useRef } from 'react';
import { TreeRecommendation, TreeSpecies } from '@/types/farm';
import { PermacultureLayer, GuildMember } from '@/types/guild';
import {
  getGuildMember,
  getDefaultLayer,
  groupByLayer,
  getGuildTemplates,
} from '@/services/guildData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CustomGuildBuilder from './CustomGuildBuilder';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface GuildBuilderProps {
  recommendations: TreeRecommendation[];
  treeSpecies: TreeSpecies[];
  selectedSpecies?: TreeRecommendation | null;
}

const LAYER_META: Record<
  PermacultureLayer,
  { label: string; height: string; icon: string; color: string; bg: string }
> = {
  canopy:        { label: 'Canopy',      height: '10 m+',  icon: '🌳', color: 'text-green-800',  bg: 'bg-green-100' },
  'sub-canopy':  { label: 'Sub-canopy',  height: '4–10 m', icon: '🌲', color: 'text-emerald-700', bg: 'bg-emerald-100' },
  shrub:         { label: 'Shrub',       height: '1–4 m',  icon: '🌿', color: 'text-lime-700',    bg: 'bg-lime-100' },
  'ground-cover':{ label: 'Ground Cover',height: '<1 m',   icon: '🍃', color: 'text-yellow-700',  bg: 'bg-yellow-100' },
  root:          { label: 'Root Layer',  height: 'below',  icon: '🥕', color: 'text-orange-700',  bg: 'bg-orange-100' },
  climber:       { label: 'Climbers',    height: 'vertical',icon: '🍇', color: 'text-purple-700', bg: 'bg-purple-100' },
  'fungi-mulch': { label: 'Fungi/Mulch', height: 'floor',  icon: '🍄', color: 'text-amber-700',   bg: 'bg-amber-100' },
};

const FUNCTION_LABELS: Record<string, string> = {
  'nitrogen-fixer':       '🌱 Nitrogen fixer',
  'dynamic-accumulator':  '⚡ Dynamic accumulator',
  'pollinator-attractor': '🐝 Pollinator attractor',
  'pest-repellent':       '🛡 Pest repellent',
  'mulch-provider':       '♻️ Mulch provider',
  'food-producer':        '🍎 Food producer',
  'soil-builder':         '🪱 Soil builder',
  windbreak:              '💨 Windbreak',
};

const LAYER_ORDER: PermacultureLayer[] = [
  'canopy', 'sub-canopy', 'shrub', 'ground-cover', 'root', 'climber', 'fungi-mulch',
];

function CompatibilityBadge({ type }: { type: 'companion' | 'avoid' }) {
  return type === 'companion'
    ? <span className="text-emerald-600 font-medium">✓ Companion</span>
    : <span className="text-red-500 font-medium">✗ Avoid</span>;
}

function MemberCard({ member, speciesName }: { member: GuildMember | null; speciesName: string }) {
  const layer = member?.layer ?? 'sub-canopy';
  const meta = LAYER_META[layer];

  return (
    <div className={`rounded-lg border p-3 ${meta.bg}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{meta.icon}</span>
        <div>
          <p className={`font-semibold text-sm ${meta.color}`}>{speciesName}</p>
          <p className="text-xs text-muted-foreground">{meta.label} · {meta.height}</p>
        </div>
      </div>

      {member && (
        <>
          <div className="flex flex-wrap gap-1 mb-2">
            {member.functions.map(fn => (
              <Badge key={fn} variant="secondary" className="text-xs">
                {FUNCTION_LABELS[fn] ?? fn}
              </Badge>
            ))}
          </div>

          {member.understoryCompanions.length > 0 && (
            <div className="text-xs mt-2">
              <p className="font-medium text-muted-foreground mb-1">Plant underneath:</p>
              <p className="text-foreground">{member.understoryCompanions.join(', ')}</p>
            </div>
          )}

          {member.treeCompanions.length > 0 && (
            <div className="text-xs mt-1">
              <p className="font-medium text-muted-foreground mb-1">Compatible trees:</p>
              <p className="text-foreground">{member.treeCompanions.join(', ')}</p>
            </div>
          )}

          {member.incompatible.length > 0 && (
            <div className="text-xs mt-1">
              <p className="font-medium text-red-500 mb-1">Keep away from:</p>
              <p className="text-red-600">{member.incompatible.join(', ')}</p>
            </div>
          )}

          {member.notes && (
            <p className="text-xs text-muted-foreground italic mt-2">{member.notes}</p>
          )}
        </>
      )}
    </div>
  );
}

function CompatibilityMatrix({ species }: { species: TreeSpecies[] }) {
  if (species.length < 2) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        Select at least 2 species to see compatibility analysis.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {species.map(s => {
        const member = getGuildMember(s.common_name);
        if (!member) return null;
        const companions = species.filter(
          other => other.id !== s.id && member.treeCompanions.some(
            c => c.toLowerCase().includes(other.common_name.toLowerCase()) ||
                 other.common_name.toLowerCase().includes(c.toLowerCase())
          )
        );
        const avoid = species.filter(
          other => other.id !== s.id && member.incompatible.some(
            c => c.toLowerCase().includes(other.common_name.toLowerCase()) ||
                 other.common_name.toLowerCase().includes(c.toLowerCase())
          )
        );
        if (companions.length === 0 && avoid.length === 0) return null;
        return (
          <div key={s.id} className="text-sm border rounded-lg p-3 space-y-1">
            <p className="font-semibold">{s.common_name}</p>
            {companions.map(c => (
              <div key={c.id} className="flex items-center gap-2">
                <CompatibilityBadge type="companion" />
                <span>{c.common_name}</span>
              </div>
            ))}
            {avoid.map(c => (
              <div key={c.id} className="flex items-center gap-2">
                <CompatibilityBadge type="avoid" />
                <span>{c.common_name}</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export default function GuildBuilder({ recommendations, selectedSpecies }: GuildBuilderProps) {
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null);
  const selectedCardRef = useRef<HTMLDivElement | null>(null);
  const templates = getGuildTemplates();

  useEffect(() => {
    if (selectedSpecies && selectedCardRef.current) {
      selectedCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selectedSpecies]);

  // Use top 20 recommendations for guild analysis
  const topSpecies = recommendations.slice(0, 20).map(r => r as TreeSpecies);
  const layerMap = groupByLayer(topSpecies);

  return (
    <div className="space-y-6">
      {/* Layer diagram */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Food Forest Layer Assignment</CardTitle>
          <p className="text-sm text-muted-foreground">
            Your top recommended species mapped to their natural permaculture layer.
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {LAYER_ORDER.map(layer => {
              const meta = LAYER_META[layer];
              const entries = layerMap.get(layer) ?? [];
              return (
                <div key={layer} className={`rounded-lg border ${meta.bg} p-3`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{meta.icon}</span>
                    <span className={`font-semibold text-sm ${meta.color}`}>{meta.label}</span>
                    <span className="text-xs text-muted-foreground">({meta.height})</span>
                    {entries.length > 0 && (
                      <Badge variant="outline" className="ml-auto text-xs">
                        {entries.length} species
                      </Badge>
                    )}
                  </div>
                  {entries.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {entries.map(({ species, member }) => (
                        <div key={species.id} className="bg-white/70 rounded px-2 py-1 text-xs font-medium">
                          {species.common_name}
                          {member?.functions.includes('nitrogen-fixer') && (
                            <span className="ml-1 text-green-600" title="Nitrogen fixer">🌱</span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">
                      No recommended species assigned to this layer yet.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="custom">
        <TabsList className="grid grid-cols-4 max-w-2xl">
          <TabsTrigger value="custom">Build Guild</TabsTrigger>
          <TabsTrigger value="details">Species Details</TabsTrigger>
          <TabsTrigger value="compatibility">Compatibility</TabsTrigger>
          <TabsTrigger value="templates">Guild Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="custom">
          <CustomGuildBuilder recommendations={recommendations} treeSpecies={topSpecies} />
        </TabsContent>

        {/* Per-species guild detail cards */}
        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Guild Roles & Companions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {topSpecies.map(s => {
                  const isSelected = selectedSpecies?.id === s.id;
                  return (
                    <div
                      key={s.id}
                      ref={isSelected ? selectedCardRef : null}
                      className={isSelected ? 'ring-2 ring-primary rounded-lg' : ''}
                    >
                      <MemberCard
                        speciesName={s.common_name}
                        member={getGuildMember(s.common_name)}
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compatibility matrix */}
        <TabsContent value="compatibility">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tree-to-Tree Compatibility</CardTitle>
              <p className="text-sm text-muted-foreground">
                Companion and incompatible pairings among your recommended species.
              </p>
            </CardHeader>
            <CardContent>
              <CompatibilityMatrix species={topSpecies} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pre-defined guild templates */}
        <TabsContent value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map(template => (
              <Card
                key={template.name}
                className={`cursor-pointer transition-all ${
                  activeTemplate === template.name ? 'ring-2 ring-primary' : 'hover:shadow-md'
                }`}
                onClick={() => setActiveTemplate(
                  activeTemplate === template.name ? null : template.name
                )}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{template.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{template.description}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-xs font-medium text-muted-foreground mb-2">
                    Centrepiece: {template.centerpieceName}
                  </p>
                  <div className="space-y-1">
                    {template.members.map(m => (
                      <div key={m.commonName} className="flex items-center gap-2 text-sm">
                        <span>{LAYER_META[m.layer].icon}</span>
                        <span className="font-medium">{m.commonName}</span>
                        <span className="text-xs text-muted-foreground">
                          {LAYER_META[m.layer].label}
                        </span>
                      </div>
                    ))}
                  </div>
                  {activeTemplate === template.name && (
                    <div className="mt-3 pt-3 border-t space-y-2">
                      {template.members.map(m => (
                        m.understoryCompanions.length > 0 && (
                          <div key={m.commonName} className="text-xs">
                            <span className="font-medium">{m.commonName} understory: </span>
                            <span className="text-muted-foreground">
                              {m.understoryCompanions.join(', ')}
                            </span>
                          </div>
                        )
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
