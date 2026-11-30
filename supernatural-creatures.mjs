// Species-bound manifestations; shared actors, life-cycle and action owners.
export const supernaturalEncounters=[
 {
  "key": "cinderwake",
  "kingdom": "dravaryn",
  "region": "cinderwake-basin",
  "place": "cinderwake-vent",
  "species": "species-cinderwake-elemental",
  "name": "Cinderwake Elemental",
  "family": "elemental",
  "actor": "elemental-cinderwake",
  "individual": "Cinderwake of the Ember Vent",
  "description": "A condensed ember manifestation held together by a heat core. Physical impact scatters its outer shell; magical disruption strikes the core.",
  "hp": 105,
  "attribute": 26,
  "proficiency": 4,
  "mana": 130,
  "age": 38,
  "anatomy": [
   "core",
   "mantle",
   "arms"
  ],
  "aggressive": true,
  "damage": 18,
  "parts": [
   "arms"
  ],
  "potential": "cinderwake-core",
  "hazards": [
   4,
   2,
   5,
   3,
   3
  ],
  "niche": "territorial",
  "social": "solitary",
  "travel": 4800,
  "material": "cinderwake-core-shard",
  "reward": 40
 },
 {
  "key": "veilshade",
  "kingdom": "elaris",
  "region": "veilshade-hollow",
  "place": "veilshade-crossing",
  "species": "species-veilshade-spirit-beast",
  "name": "Veilshade Spirit Beast",
  "family": "spirit-beast",
  "actor": "spirit-veilshade",
  "individual": "Sileth of the Veil",
  "description": "A coherent spirit-beast projection anchored by its essence. Mundane impact passes through much of its shape, while spiritual harm disrupts it directly.",
  "hp": 88,
  "attribute": 25,
  "proficiency": 4,
  "mana": 140,
  "age": 90,
  "anatomy": [
   "essence",
   "head",
   "paws",
   "tail"
  ],
  "aggressive": false,
  "damage": 14,
  "parts": [
   "paws"
  ],
  "potential": "veilshade-essence",
  "hazards": [
   2,
   5,
   5,
   1,
   3
  ],
  "niche": "territorial",
  "social": "solitary",
  "travel": 3600,
  "intelligent": true,
  "privateFact": "Sileth remembers a seam where the mortal path approaches the spirit realm; crossing it requires more than ordinary travel."
 },
 {
  "key": "oathgrave",
  "kingdom": "valedorn",
  "region": "oathgrave-crypt",
  "place": "oathgrave-vault",
  "species": "species-oathgrave-revenant",
  "name": "Oathgrave Revenant",
  "family": "undead",
  "actor": "revenant-oathgrave",
  "individual": "The Oathgrave Sentinel",
  "description": "An animated mortal remnant sustained by an oath-sigil, not a resurrected person. It endures physical blows but spiritual damage tears at the binding.",
  "hp": 118,
  "attribute": 27,
  "proficiency": 4,
  "mana": 110,
  "age": 110,
  "anatomy": [
   "bones",
   "arms",
   "head",
   "oath-sigil"
  ],
  "aggressive": true,
  "damage": 22,
  "parts": [
   "arms"
  ],
  "potential": "oathgrave-binding",
  "hazards": [
   4,
   2,
   5,
   4,
   2
  ],
  "niche": "territorial",
  "social": "solitary",
  "travel": 4200,
  "material": "oathgrave-sigil-fragment",
  "reward": 45
 },
 {
  "key": "gilded",
  "kingdom": "asteria",
  "region": "gilded-vault",
  "place": "gilded-antechamber",
  "species": "species-gilded-mimic",
  "name": "Gilded Vault Mimic",
  "family": "mimic",
  "actor": "mimic-gilded",
  "individual": "The Gilded Vault Mimic",
  "description": "A shapeshifting ambush organism disguised as an ornate coffer. Its living imitation membrane is susceptible to magical disruption.",
  "hp": 76,
  "attribute": 23,
  "proficiency": 3,
  "mana": 90,
  "age": 16,
  "anatomy": [
   "membrane",
   "jaws",
   "tendrils",
   "core"
  ],
  "aggressive": true,
  "damage": 15,
  "parts": [
   "jaws"
  ],
  "potential": "gilded-imitation",
  "hazards": [
   3,
   1,
   4,
   4,
   2
  ],
  "niche": "predator",
  "social": "solitary",
  "travel": 2400,
  "material": "gilded-mimic-membrane",
  "reward": 30,
  "disguised": true
 }
];
export const supernaturalForms={
 "furnace-heart": {
  "species": "species-cinderwake-elemental",
  "name": "Furnace Heart Elemental",
  "proofs": [
   "stable-heat-core",
   "mantle-compression"
  ],
  "hp": 35,
  "attack": 5,
  "minimumHp": 80,
  "cost": 14,
  "seconds": 900,
  "environment": 65,
  "ability": {
   "name": "Furnace Eruption",
   "damage": 43,
   "channel": "magical",
   "cost": 11,
   "recovery": 45,
   "part": "core"
  }
 },
 "pyre-incarnate": {
  "species": "species-cinderwake-elemental",
  "parent": "furnace-heart",
  "name": "Pyre Incarnate",
  "proofs": [
   "sustained-furnace",
   "core-convergence"
  ],
  "hp": 50,
  "attack": 8,
  "minimumHp": 120,
  "cost": 22,
  "seconds": 1800,
  "environment": 75,
  "ability": {
   "name": "Pyre Convergence",
   "damage": 65,
   "channel": "magical",
   "cost": 18,
   "recovery": 65,
   "part": "core"
  }
 },
 "moonveil-spirit": {
  "species": "species-veilshade-spirit-beast",
  "name": "Moonveil Spirit Beast",
  "proofs": [
   "essence-coherence",
   "veil-resonance"
  ],
  "hp": 24,
  "attack": 3,
  "minimumHp": 65,
  "cost": 12,
  "seconds": 900,
  "ability": {
   "name": "Moonveil Resonance",
   "damage": 39,
   "channel": "spiritual",
   "cost": 10,
   "recovery": 45,
   "part": "essence"
  }
 },
 "veilwalker-sovereign": {
  "species": "species-veilshade-spirit-beast",
  "parent": "moonveil-spirit",
  "name": "Veilwalker Sovereign",
  "proofs": [
   "sustained-projection",
   "spirit-boundary-control"
  ],
  "hp": 36,
  "attack": 5,
  "minimumHp": 95,
  "cost": 20,
  "seconds": 1800,
  "ability": {
   "name": "Veilwalker Severance",
   "damage": 58,
   "channel": "spiritual",
   "cost": 16,
   "recovery": 65,
   "part": "essence"
  }
 },
 "iron-oath-revenant": {
  "species": "species-oathgrave-revenant",
  "name": "Iron Oath Revenant",
  "proofs": [
   "binding-stability",
   "bone-reinforcement"
  ],
  "hp": 38,
  "attack": 7,
  "minimumHp": 90,
  "cost": 14,
  "seconds": 1200,
  "resistance": 40,
  "ability": {
   "name": "Iron Oath Rend",
   "damage": 44,
   "channel": "spiritual",
   "cost": 11,
   "recovery": 45,
   "part": "oath-sigil"
  }
 },
 "crypt-oath-warden": {
  "species": "species-oathgrave-revenant",
  "parent": "iron-oath-revenant",
  "name": "Crypt Oath Warden",
  "proofs": [
   "sustained-oath",
   "sigil-mastery"
  ],
  "hp": 55,
  "attack": 11,
  "minimumHp": 130,
  "cost": 23,
  "seconds": 2100,
  "resistance": 50,
  "ability": {
   "name": "Crypt Oath Sentence",
   "damage": 63,
   "channel": "spiritual",
   "cost": 17,
   "recovery": 65,
   "part": "oath-sigil"
  }
 },
 "ironlock-mimic": {
  "species": "species-gilded-mimic",
  "name": "Ironlock Mimic",
  "proofs": [
   "stable-imitation",
   "tendril-control"
  ],
  "hp": 28,
  "attack": 5,
  "minimumHp": 55,
  "cost": 11,
  "seconds": 720,
  "resistance": 30,
  "ability": {
   "name": "Ironlock Clamp",
   "damage": 35,
   "channel": "kinetic",
   "cost": 8,
   "recovery": 35,
   "part": "tendrils",
   "injury": {
    "site": "arm",
    "description": "Crushed grip",
    "blocks": [
     "grip"
    ]
   }
  }
 },
 "vault-devourer": {
  "species": "species-gilded-mimic",
  "parent": "ironlock-mimic",
  "name": "Vault Devourer",
  "proofs": [
   "layered-imitation",
   "core-expansion"
  ],
  "hp": 42,
  "attack": 9,
  "minimumHp": 85,
  "cost": 18,
  "seconds": 1500,
  "resistance": 40,
  "ability": {
   "name": "Vault Devourer Crush",
   "damage": 51,
   "channel": "kinetic",
   "cost": 13,
   "recovery": 50,
   "part": "jaws"
  }
 }
};
export const supernaturalInnate={
 "innate-cinderwake-elemental": {
  "species": "species-cinderwake-elemental",
  "ability": {
   "name": "Ember Mantle Flare",
   "damage": 28,
   "channel": "magical",
   "cost": 7,
   "recovery": 35,
   "part": "core"
  }
 },
 "innate-veilshade-spirit-beast": {
  "species": "species-veilshade-spirit-beast",
  "ability": {
   "name": "Veil Echo",
   "damage": 25,
   "channel": "spiritual",
   "cost": 7,
   "recovery": 35,
   "part": "essence"
  }
 },
 "innate-oathgrave-revenant": {
  "species": "species-oathgrave-revenant",
  "ability": {
   "name": "Oathbrand",
   "damage": 30,
   "channel": "spiritual",
   "cost": 8,
   "recovery": 40,
   "part": "oath-sigil"
  }
 },
 "innate-gilded-mimic": {
  "species": "species-gilded-mimic",
  "ability": {
   "name": "False-Lid Grasp",
   "damage": 21,
   "channel": "kinetic",
   "cost": 5,
   "recovery": 25,
   "part": "tendrils",
   "injury": {
    "site": "arm",
    "description": "Constricted arm",
    "blocks": [
     "grip"
    ]
   }
  }
 }
};
export const supernaturalPotential={
 "cinderwake-core": {
  "species": "species-cinderwake-elemental",
  "forms": [
   "furnace-heart"
  ]
 },
 "veilshade-essence": {
  "species": "species-veilshade-spirit-beast",
  "forms": [
   "moonveil-spirit"
  ]
 },
 "oathgrave-binding": {
  "species": "species-oathgrave-revenant",
  "forms": [
   "iron-oath-revenant"
  ]
 },
 "gilded-imitation": {
  "species": "species-gilded-mimic",
  "forms": [
   "ironlock-mimic"
  ]
 }
};
export const supernaturalHazards={
 "furnace-heart": [
  5,
  2,
  6,
  4,
  4
 ],
 "pyre-incarnate": [
  6,
  3,
  7,
  5,
  6
 ],
 "moonveil-spirit": [
  3,
  6,
  6,
  1,
  4
 ],
 "veilwalker-sovereign": [
  4,
  7,
  7,
  2,
  5
 ],
 "iron-oath-revenant": [
  5,
  2,
  6,
  4,
  3
 ],
 "crypt-oath-warden": [
  6,
  2,
  7,
  5,
  4
 ],
 "ironlock-mimic": [
  4,
  1,
  5,
  4,
  2
 ],
 "vault-devourer": [
  5,
  2,
  6,
  5,
  3
 ]
};
export const supernaturalUtilities={
 "ember-reconstitution": {
  "species": "species-cinderwake-elemental",
  "name": "Ember Reconstitution",
  "kind": "rest",
  "part": "core",
  "cost": 8,
  "seconds": 20,
  "recovery": 70,
  "hp": 26
 },
 "veilshade-phase": {
  "species": "species-veilshade-spirit-beast",
  "name": "Veilshade Phase",
  "kind": "guard",
  "part": "essence",
  "cost": 6,
  "seconds": 5,
  "recovery": 40,
  "mode": "evade"
 },
 "oath-reassembly": {
  "species": "species-oathgrave-revenant",
  "name": "Oath Reassembly",
  "kind": "rest",
  "part": "oath-sigil",
  "cost": 9,
  "seconds": 25,
  "recovery": 80,
  "hp": 30
 },
 "coffer-shell": {
  "species": "species-gilded-mimic",
  "name": "Coffer Shell",
  "kind": "guard",
  "part": "membrane",
  "cost": 4,
  "seconds": 5,
  "recovery": 40,
  "mode": "brace"
 }
};
const natures={
 "species-cinderwake-elemental": {
  "existence": "Elemental manifestation",
  "anchor": "core",
  "resistances": {
   "kinetic": 45,
   "environment": 60
  },
  "vulnerabilities": {
   "magical": 30
  }
 },
 "species-veilshade-spirit-beast": {
  "existence": "Embodied spirit projection",
  "anchor": "essence",
  "resistances": {
   "kinetic": 70
  },
  "vulnerabilities": {
   "spiritual": 50
  }
 },
 "species-oathgrave-revenant": {
  "existence": "Animated mortal remnant",
  "anchor": "oath-sigil",
  "resistances": {
   "kinetic": 30,
   "environment": 50
  },
  "vulnerabilities": {
   "spiritual": 75
  }
 },
 "species-gilded-mimic": {
  "existence": "Living adaptive mimic",
  "anchor": "membrane",
  "resistances": {
   "kinetic": 20
  },
  "vulnerabilities": {
   "magical": 50
  }
 }
};
export const creatureNature=species=>Object.hasOwn(natures,species)?structuredClone(natures[species]):undefined;
