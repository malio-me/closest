# Contextual household generation (GM)
Use established local culture, history, racial lifecycles, economy, professions,
family circumstances and succession law as the basis for a household. Do not
equate noble authority with male gender, or assume one heir and one parent.
Vary family size, branches, personal ambitions, names, genders, and relationships.
The GM chooses historically meaningful family composition; use the seeded defaults
for unspecified identity and traits, not a random role or cultural stereotype.
A house may have a woman, man or other eligible head or heir under its actual
law and history. The existing organisation and political owners determine offices.
No mandatory global inheritance-by-gender rule is introduced.

`gm-register` optionally accepts one `household` object with `family`,
`location`, `context` (registered fact IDs from the world), optional `surname`,
and `members` (1–10). Define a new family, institution, local facts, careers,
goals, native enrollment or inheritance pools in the same ordinary registration
where appropriate. Each member needs a distinct `id`, positive historical
`age` in years, and contextually authored `story`. Optional `name`, `surname`,
`gender`, `race`, `subtype`, `mixedHeritage`, `location`, `houses`,
`parents` (0–2), `birthOrder`, `legitimacy`, partial personality `traits`,
partial `relationships`, `knowledge`, `shareable`, and `goals` are supported.
Unknown names, genders and traits use the campaign RNG. No mandatory parenting,
shared affection, marriage, profession, office or native rank is manufactured.
Reference local context facts without automatically granting all NPCs knowledge
of them. Each character is an actual actor with the usual life, money,
relationship, greeting and routine owners. Use actual birth actions for newborns,
not this historical introduction.

To establish missing parentage for an already registered mortal, use
`kinshipParents: { childId: { parentId: "fact-established-parentage" } }`
with a registered narrative fact and actual parent and child lifecycles.
Existing parents, house membership, legitimacy, birth order and personal powers
remain intact. A parent may be introduced in the same transaction.
No addition to a resolved birth, wildlife genealogy or more than two parents
through this operation. Knowledge of the child's and parent's biographies
and the new parentage fact controls its disclosure. No automatic inheritance
reroll, marriage, property transfer, or office. A new relation may affect
future ordinary descent-based eligibility.

No campaign migration is required or authorised. Existing handcrafted world
fixtures and prior campaign records remain as they are. Use this optional
authoring input during fresh generation and for separately approved historical
additions. Do not use it to invent past mechanical outcomes.

Fresh seeded ancestral households now draw gender, relationships and family size independently of geographic generation, with locally grounded biographies and recognised succession where appropriate. Canonical authored houses retain their established members. For contextual historical introductions, parent-first ordering derives unspecified racial ancestry through the existing descent function; the GM may supply an established identity explicitly.

## Contextual individuals and backgrounds
Use `characters` with the same location/context/members shape as `household`,
omitting family to introduce unrelated NPCs. Their default names are independent
and their unspecified race/subtype follows the registered local demographics
rather than a universal human assumption. Explicit choices and recorded
parentage take precedence. Both forms use the same actor and history owners.
Optional member fields:
- `history`: up to eight {key, age, text, shareable?} events (age in years).
  The character knows their own history; events default to private.
- `careers`: profession ID to {event, cp?, skills, reputation?, mastery?}.
  The event references a history key (or biography). No credential is generated.
- `memberships`: organisation ID to {event, role, standing?}; the historical
  owner permits only ordinary permissionless roles, not automatic authority.
- `potential`: up to sixteen {group, disciplines, profile?} groups. An omitted
  profile draws once from the established population aptitude distribution.
  Overlapping disciplines are rejected; native enrollment still applies its
  own correlated aptitude and advancement rules. Potential is not mastery.
- `pools`: existing inheritance pool IDs (ordinary initial draw restrictions
  still apply). `livelihood`, `carePolicy` and `goals` use the usual independent
  agency schemas. Goals reference actual registered targets, not invented outcomes.

Seeded native workers now have distinct local histories, ages of entry,
personal motivations and real local paid work alongside native growth goals.
Their shared campaign still resolves work, training and payments normally.

## Fresh campaign integration
Generated-world openings use the existing contextual authoring form for the
player's household, and introduce a small local cast with distinct histories,
careers, ordinary memberships and actual work or training opportunities.
Selected noble houses preserve their established charter and inheritance laws
but draw head/heir identity, age, gender and personality in the fresh campaign.
The recognised heir is not automatically the eldest child. Known parents and
siblings have chronological genealogy and independent agency; existing
family transmission remains authoritative. Explicit parent names, mixed
ancestry, and a deliberate no-local-family choice are respected. The fixed
non-generated foundation remains available for deterministic authored tests.
Only known contacts are revealed to the player; private history remains private.
No changes are made to existing campaigns.

## Regional societies
Generated frontier regions now include a connected smaller settlement within
 their actual world scope. Each has a historical founding cause, regionally
appropriate economic activity, a finite civilian cohort and treasury, grain
exchange, public notices and independent local authority. The first satellite
has a historically recognised baronial dynasty; other satellites vary between
noble households and non-hereditary associations. Historic charters establish
civil office, not unrestricted combat powers, automatic recognition of future
claimants or a military conquest. Distinct local political agreements are
proposed and ratified or rejected by the ordinary political owner; trade
access follows actual acceptance and available funds and stock. No extra
population simulator or political ledger is created.

## Shared histories and regional traditions
Generated regions now have an ordinary religious observance linked to a shared
historical episode involving their town and satellite settlement. Historical
records, belief, and unverified rumours are distinguished by the existing fact
kinds; public notices reveal only facts. Named custodians and attendants have
ordinary careers, independent relationships and finite provision stores.
Historical disputes with the local learning institution supply actual optional
rivalry and bilateral political actions. Other regions may instead favour
cooperation. No belief automatically establishes a deity, patron, pact, or
native cultivation. Public authorities can purchase real grain into their
existing granary, including in response to the existing provisioning event.

## Regional schools and professional access
Each frontier now has a school connected to its satellite settlement. Local
livelihoods shape its profession and native curriculum, and existing academy
admission supports open or demonstrated-capability paths. Students pay actual
tuition, train through ordinary skill and native actions, earn standing, and
may request faculty mentorship. Historical audits describe institutions, not
private talent. Local authorities and faculty retain independent education
grant budgets, and the existing sponsorship owner requires separate offers,
acceptance and further standing before milestone payments. Sponsored lessons
require active funding; no academy attendance grants a rank or qualification.

## Informal education and independent sects
Generated family and neighbourhood careers now provide actual consent-backed
private apprenticeships when relevant professional competence is established.
Noble family instruction does not grant office; ordinary household expertise
varies with historical experience. Familiarity opens the opportunity, not
automatic acceptance or attainment. Independent local sects offer voluntary
membership, a separate treasury, practical work, professional mentorship and
a native curriculum distinct from the regional school. They use existing
native and professional laws and do not confer rank on joining.

## Live GM authoring
Use the authenticated read-only `gm-context` command with the current player
`actorId` and optional `selection: {location, actorIds, entityIds}` to obtain
the relevant registered local people, families, roles, histories, politics,
routes and civic records. Facts identify whether the player already knows
them; the GM-only view must never be shown wholesale to the player. Use the
ordinary player scene for disclosed information and feasible actions.
The same context is available through the trusted gm-turn CLI context mode and the existing snapshot bridge's inspectGmContext read.

The GM may add a custom settlement or site with `gm-register`, using
`regionalLocations: {newPlaceId: existingRegionId}` alongside a new location
entity linked to that region or an existing place in it. Author the actual
routes, local facts, institutions, residents and any ordinary economy through
the existing maps; use `household` or `characters` for contextual individuals.
The existing regional scope now contains the place; no habitat capacity,
sovereignty or resource is created. The map cannot relocate an existing site
or restore annihilated terrain. A narrative introduction can use an ordinary
GM batch of registration, limited revelation and a real player interaction,
with all receipts committed once and private knowledge preserved.

## Racially coherent generated nobility
Fresh generated noble openings accept non-human and mixed mortal ancestry;
selected household heads, heirs and relatives follow actual racial adulthood
and chronological parentage. Elaris has an elven court in generated worlds.
The selected dynasty's existing charter and inherited native law are retained;
ancestry does not create office, rank, a licence or a culture-wide personality.
Fixed authored foundation fixtures retain their historical identity constraints.
Existing campaigns are not rewritten. Regional cultural assignments and age
windows are provisional, not restrictions on the wider setting or GM authorship.

Generated noble households may include a younger half-sibling from a separate
relationship, as a separate parental branch with actual known genealogy and
independent biography. No marriage, adoption, succession change or consent
is inferred. Fully disclosed shared ancestry also supports extended-relative
inspection across household boundaries. Social parentage and biological
transmission remain distinct; no adoption mechanic is introduced here.

Historical social relationships use `kinshipCaregivers: {child: {guardian: {kind, fact, sinceAge}}}`, or the same `caregivers` map on a contextual member. Kinds are guardian, adoptive-parent, and step-parent. The authored fact must establish a relationship that began during the child's minority, with an adult caregiver. Known social relatives appear separately from biological genealogy, and a known guardian may provide real support through the existing dependent action. An adult's relationship does not grant hereditary power, house membership, succession, marriage or consent. Historical records are additive only; actual adoption proceedings, relationship termination and new marriage remain contextual gameplay matters, not automatic outcomes. Fresh noble generation can include a ward without bloodline claims.

### Live transport
The existing trusted gateway and authenticated local GM transport accept
`{intent:'gm-batch', campaignId, actorId, batch}`, where batch is the
existing bounded GM batch with the same campaign/actor, expected revision,
and explicit steps. Only the GM credential is accepted, including under the
transaction worker's lock. Registration, disclosure and consequential actions
use their existing owners; a rejection or material interruption retains the
committed prefix and stops later steps. Player views do not gain private facts.
The save is published once by the existing transaction worker. If delivery is
uncertain, inspect the persisted original receipts; an attempted repeat of the
batch is rejected, not resolved again. No new provider or journal is required.

The GM-only `gm-batch-reconcile` read accepts the original batch envelope
(with the intent changed), and confirms only exact contiguous ordinary
receipts, including activity options and their actual end revisions. It never
executes an absent step, fabricates an original rejection reason, or treats
the latest revision as the historical end of the batch. The CLI has the
corresponding `reconcile` mode. A confirmed prefix is not a confirmation of
the uncommitted suffix; retain the original requests and interpret the actual
current scene before making any new decision.

New single gameplay receipts retain their authorised world-turn budget and
actual final revision (including autonomous actions) in an optional span.
Older saves remain valid; a legacy single-action receipt without this span
cannot establish an exact historical GM batch boundary. Ordinary historical
receipt reading remains available. No inferred NPC outcomes or new journal.

Generated opening neighbours now sample the existing local mortal community
weights, with career start ages bounded by racial adulthood. A newly arriving
prospective scholar or person raised elsewhere is not assigned a fictitious
prior acquaintance. A noble household may still include established estate
acquaintances. The GM context includes relevant historical parentage facts,
ordinary human race labels and the age at death for deceased people. These
are corrections to fresh opening scenes and contextual inspection, not changes
to existing campaign records.

For a generated prospective scholar raised in another kingdom, the created
family remains in the specified upbringing region. Its careers, lessons,
relationships and ordinary targets are located there; the player starts at
the chosen place of study. Known distant relatives remain known, but cannot
be treated as physically present. This is a provisional default for that
specific fresh opening, not a rule that all migrants leave their families.

## Historical institutional capital
GM registration accepts optional `accountEndowments: {accountId: {coins, fact}}`. Each positive finite integer opening balance requires a newly authored narrative fact on the matching entity. This is capital already held by an introduced society, not a reward, monetary transfer, or gameplay action. Only non-actor entity accounts with zero balance qualify: a newly registered account, or an account and entity registered together in a prior authoring receipt with no subsequent gameplay resolution and no prior endowment. No existing player account, arbitrary balance edit, repeat capitalisation, or elapsed-time change. Ordinary receipts preserve the initial capital and its provenance. After play resumes, wages, commerce, taxes and other financial changes use their existing action owners. No save migration is needed.

## Historical personal cultivation
**5 December correction:** ordinary NPC generation can use direct `historicalAttainment: {actorId: {fact, native: {arcane: {...}, martial: {...}}, mana?, stock?}}` in the same GM registration that introduces and enrolls the actor. The native entries are the durable personal state fields of their existing owners, not a universal rank. The actor-linked biography justifies the initial stage and capabilities; normal validators check anatomy, knowledge, proofs and resource bounds without replaying a lifetime. Native enrollment still establishes potential and inheritance. Opening possessions may reference ordinary registered items in the actor's initially empty stock. Current campaigns and existing people cannot be edited through this route. Shared permissions and externally owned constructs retain their existing laws. No live actions or training receipts are manufactured. Historical practice below is optional, not the default. Compact native forms: Martial `{realm, learnedTechniques?, meridians?, gates?, refined?, vital?, adaptedRealm?}` derives conventional MC-01 structures and realm-intrinsic techniques; Arcane `{circle, learnedSpells, ...nativeArchitecture}` derives core/structures and the chosen formulas' principle study; Soul `{stage, su?, essence?, coherence?, integrity?, consciousness?}` covers the personal foundation through Soul Refinement. Other compact native forms: Runic `{order, learnedPatterns, learnedGlyphs?, inscriptions?}` derives mastery and studied glyphs, optionally initializes a newly authored personal inscription. Historical Order is recorded with its biography, not dependent on retaining all past demonstration artifacts; future advancement still needs native proof; Dimensional `{attainment, anchors?, sru?}` derives the lattice from native gates; Genesis `{stage, organ?, modifications?, integrated?, adaptationProof?, gcu?, metabolic?}` covers stages 1–9 with individual organ choices; Covenant `{grade, spirit, communionFact?, completedPact?, cru?}` covers grades 1–5 and only permits a completed closed pact between newly introduced parties; Mysticism `{consecration, site, charge?}` covers grades 1–4 without granting current permission; Godhood `{rank, domain?, deu?}` covers ranks 1–4 with a newly authored recognized domain and custodian where required. Explicit native records remain supported. Ordinary people may use the same registration solely for `stock` and `coins` with new inventory/account owners; no power-system enrollment is required. No blanket technique or spell grant.

A GM registration introducing a new mortal NPC may include `historicalTraining: {actorId: {fact, steps: [{targetId, attempts}]}}`. The fact must be an actor-linked narrative biography newly established in that registration and known to the actor. Enrol and generate aptitude/inheritance using the ordinary native owners. Select a bounded sequence of actual local, self-contained native personal practice targets and ordinary self-rest. The registered actor must have sufficient adult lifetime for the sessions' actual durations. The same action planner, RNG, costs, native preparation and application, proof gates and bodily development apply; no desired rank or supplied proof is accepted. Repeated attempts are finite pre-authored practice, not retries of a committed registration or guaranteed success. A rejected exercise stops that step; later steps can attempt other exercises. The registration receipt records committed sessions, failures, infeasibility and actual historical duration. Current campaign time, existing target progress, unrelated actors, live schedules and world events do not advance. This is restricted historical authoring for a newly registered actor, not another player progression route, an external transaction or retrospective revision of an existing NPC. Current scope includes personal Martial embodiment through Intent Manifestation, Arcane study and personal Circle requirements, Soul through Refinement, Dimensional through local Fold demonstrations, and Runic personal artifacts through early Orders. Soul essence can be consumed only from a new finite source registered with that history. Dimensional and Runic demonstrations require newly registered actor-specific one-use targets without external discovery or effects. Runic sites must be newly registered, unbound and nonportable, with the ordinary actor ownership, material, charge, integrity and proof requirements. Optional `materials` in the historical training plan supplies a finite opening stock of registered material/core items exclusively to the new Runic actor, recorded in that registration receipt; all consumption remains ordinary native consumption. Existing sites, inventories, players, affiliations, external consent, shared works and temporary manifestations remain protected. Do not claim attainment that the actual native state does not show. No migration or new mechanical ledger.

Historical personal preparation also supports Genesis self-perception and cellular demonstrations, self-regulation, finite nutrient/substrate stocks and restoration of actual personal injuries; materials remain limited to the enrolled law's ordinary items. Newly authored traditional divine actors with recorded lifetimes may develop their own Firmament using newly registered finite essence sources and personal architecture, without granting divinity to a mortal or claiming a domain. Covenant can resolve perception of a newly registered independent spirit and personal nexus preparation. Mysticism permits personal assessment only until actual independent patron consent is established. Communion, divine domain acknowledgement, pacts, patron grants and other shared or consent-dependent milestones are deliberately not fabricated by this personal-history path. Existing actors, shared sources, current time and external decisions remain protected. These are representative paths, not a replacement for ordinary live advancement.

### Shared historical cultivation
For newly introduced actors in one registration, optional nondecreasing integer `phase` fields interleave their existing historical steps. A `{phase,respond:true,attempts:1}` step allows that actor to choose a feasible response from their own known authored goals by the ordinary NPC ranking; it cannot specify an acceptance target. Include each participant's own actor-linked biography and lifetime. Shared native targets, pacts, shrines and domains must be registered in the same transaction; existing actors and institutions are not altered. Actual personal preparation, offers, independently selected spirit communication or pact responses, patron approval/refusal, and domain acknowledgement/refusal still use the native planners and costs. Durations age temporary permissions within the history; spent proof and durable ownership persist, while temporary messages, petitions and blessings are not carried into live play. A historically sealed pact retains only its actual remaining term; an expired term is represented at the current clock boundary, including epoch zero, and ordinary settlement determines closure or breach. No new progression owner or live chronology advancement. These are finite representative historical interactions, not an autonomous lifetime simulation.

Historical authoring consolidation: representative native trajectories now demonstrate Martial Intent Manifestation, Arcane Fifth Circle, Soul Refinement, Dimensional Fold, Runic Fifth Order, Genesis Cellular Control, Godhood Established Divinity, Covenant Harmonic Channeling and Mysticism Intercession. Covenant formation and harmony require actual separate spirit acceptance and both paid contributions. Intercession requires independent recipient acceptance after patron approval. An expired historical pact may be settled through the ordinary native owner even at epoch zero. These are demonstrated representative attainments, not universal maximum ranks, guaranteed starting strengths, or claims that every later external proof is historical-authoring compatible. Focused exact-head CI at cde32fa passed 155/155. Consolidate the existing release with the comprehensive regression; no further catalogue expansion or campaign migration. Return to GM-led contextual population after release approval; extend only genuine gameplay blockers.
