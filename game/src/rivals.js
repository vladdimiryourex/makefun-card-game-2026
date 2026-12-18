'use strict';
/* Emberfall Duels — 40 rivals in 5 courts of 8. Each rival has a distinct
   AI profile (kind weights), portrait recipe and taunt lines. */

const EF_COURTS = [
  { name: 'Ember Court', suit: 'ember', accessory: 'crown', robe: '#7a1d10' },
  { name: 'Tide Court', suit: 'tide', accessory: 'hood', robe: '#10395e' },
  { name: 'Thorn Court', suit: 'thorn', accessory: 'horns', robe: '#14401c' },
  { name: 'Gale Court', suit: 'gale', accessory: 'mask', robe: '#341a5e' },
  { name: 'Ash Court', suit: 'ember', accessory: 'halo', robe: '#2b2b33' },
];
const EF_RIVAL_NAMES = [
  ['Kael', 'Flame of the First Court'], ['Mira', 'Keeper of Coals'], ['Rurik', 'the Ashen Duelist'], ['Sera', 'Voice of the Pyre'],
  ['Dain', 'Smith of Embers'], ['Lys', 'the Kindled Rose'], ['Orin', 'Warden of Cinders'], ['Vespera', 'Thorn of the Dusk Court'],
  ['Nixie', 'Oracle of the Shallows'], ['Coral', 'Singer of Reefs'], ['Maris', 'the Drowned Blade'], ['Elowen', 'Oracle of the Second Echo'],
  ['Tomas', 'Ferryman of the Deep'], ['Ines', 'Mistress of Tides'], ['Soren', 'the Sunken King'], ['Aveline', 'Queen of the Lagoon'],
  ['Briar', 'the Sleeping Thicket'], ['Hazel', 'Witch of the Briars'], ['Rowan', 'Guardian of Roots'], ['Fern', 'the Green Silence'],
  ['Alder', 'Voice of the Heartwood'], ['Moss', 'the Patient One'], ['Ivy', 'Strangler of Courts'], ['Sylas', 'Lord of Thorns'],
  ['Zephyr', 'the First Wind'], ['Aria', 'Singer of Storms'], ['Kaelith', 'Blade of the Skyfall'], ['Nocturne', 'the Crescent Mask'],
  ['Vayne', 'Rider of Squalls'], ['Sirocco', 'the Burning Wind'], ['Lyra', 'Oracle of the Summit'], ['Tempest', 'Herald of Ruin'],
  ['Cinder', 'the Last Ember'], ['Ashka', 'Widow of Ashes'], ['Morvain', 'the Hollow King'], ['Seraphine', 'Angel of Cinders'],
  ['Draven', 'Executioner of Courts'], ['Nyx', 'Mother of the Long Night'], ['Ignivar', 'the World Pyre'], ['Emberfall', 'the Final Flame'],
];
const EF_TAUNTS = [
  'Your deck is kindling. I am the fire.', 'The court has already judged you.',
  'Every chain breaks. So will yours.', 'I have buried better duelists than you.',
  'Watch my intent — it will not save you.', 'The arena remembers every loser.',
  'Play your best card. I insist.', 'Ashes to ashes, duelist.',
];
const EF_SKIN = ['#f2c79b', '#e0a878', '#c97e4f', '#8a5a34', '#f7d7b5', '#a66a3f'];
const EF_HAIR = ['#2b1a12', '#5a3319', '#c9c9d4', '#7a1d10', '#1c2b4a', '#274d1f', '#e8e3d5', '#3a2a5e'];

/* AI profiles rotate: aggressive, defensive, combo, control, balanced. */
const EF_PROFILES = [
  { name: 'Aggressive', dmg: 1.5, heal: 0.5, block: 0.6, status: 0.8, draw: 0.7 },
  { name: 'Defensive', dmg: 0.8, heal: 1.2, block: 1.6, status: 1.0, draw: 0.8 },
  { name: 'Combo', dmg: 1.1, heal: 0.7, block: 0.8, status: 1.0, draw: 1.5 },
  { name: 'Control', dmg: 0.9, heal: 0.9, block: 1.0, status: 1.6, draw: 1.0 },
  { name: 'Balanced', dmg: 1.0, heal: 1.0, block: 1.0, status: 1.0, draw: 1.0 },
];

function efBuildRivals() {
  const rivals = [];
  EF_RIVAL_NAMES.forEach(([name, title], i) => {
    const court = EF_COURTS[Math.floor(i / 8)];
    const suit2 = EF_SUITS[(EF_SUITS.findIndex(s => s.id === court.suit) + 1 + (i % 3)) % 4].id;
    rivals.push({
      index: i, name, title, court: court.name, courtIndex: Math.floor(i / 8),
      suit: court.suit, suit2,
      life: 28 + Math.floor(i * 0.8) + (i % 8 === 7 ? 5 : 0),
      profile: EF_PROFILES[i % EF_PROFILES.length],
      taunt: EF_TAUNTS[i % EF_TAUNTS.length],
      winLine: 'The ' + court.name + ' bows to a new flame.',
      portrait: {
        skin: EF_SKIN[i % EF_SKIN.length], hair: EF_HAIR[(i * 3) % EF_HAIR.length],
        robe: court.robe, accessory: court.accessory,
        hairStyle: i % 4, grin: i % 3, scar: i % 5 === 0,
      },
      arena: EF_ARENAS[i % EF_ARENAS.length],
    });
  });
  return rivals;
}
const EF_RIVALS = efBuildRivals();
