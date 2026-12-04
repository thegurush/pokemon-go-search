# V78 Top Attackers

The application loads saved rankings embedded in index.html. Visitors do not
wait for a ranking source. The saved JSON is data/attacker-rankings.json.

Ranking policy: level 40, perfect IVs, eDPS, neutral defense 180, solo team of six,
10-second relobby, half-second turns, Mega level 1, type affinity off. Typed
rankings apply the selected attacking type's effectiveness. Mixed fast/charged
pairs must beat that form's same-type pair and reach 85% of the strongest
same-type attacker. Overall uses neutral effectiveness. Elite-off rankings are
calculated separately. One best eligible fast/charged pair is enough; the native
query accepts the charged move in either slot without requiring an unlock.

## Refreshing

`node rankings/refresh.cjs CALCULATOR_CHECKOUT DATA_CHECKOUT`

Calculator code is pinned to eef2ddbb822bae0c0f4f5060115aef39dbea091a. The
refresh reads current Pokémon and move data from a clean Git checkout, checks
its shape and move references, and recalculates from every eligible moveset.
Existing reviewed identities must still be released and match their types.

New deck forms confirmed by the availability updater enter ranking calculation
when DialgaDex reports a unique released form with the same species, form,
and types, and the sprite decodes. A form still unconfirmed by either data
source stays out of the rankings. Unrecognized native moveset expressions block
publication through the existing regression checks.

The daily-rankings.yml workflow is scheduled at 12:57 UTC and supports manual
runs. It recalculates all 38 ranking groups, decodes ranking sprites, runs the
regression and Chromium tests, then publishes and verifies the hosted HTML.
The shared Pages concurrency group serializes it with the availability updater
and publisher.

## Known limits

See RELEASE_NOTES.md for held forms and native-search approximations. Source
code is executed only during builds from the pinned checkout; upstream JS is
not embedded in the application. Source URLs and hashes accompany saved data.
The source-output review is an engineering provenance decision, not a claim of
maintainer permission or legal clearance.

## Tests

Existing preservation, slider and browser suites include the V78 behavior.
`node tests/ranking_refresh.cjs` checks input validation and automatic form admission.
`node tests/ranking_refresh_integration.cjs CALCULATOR_CHECKOUT DATA_CHECKOUT`
recalculates a simulated balance change and verifies that a move missing from the source catalog
leaves both saved outputs intact. The simulation never modifies production data.
