# Assay: is NFD + stripping combining marks enough to fold accents in slugify, or do we need a transliteration table?

- **Question:** For `slugify`, does `normalize("NFD")` + removing `\p{M}` fold accented letters correctly ("São Paulo" → "sao-paulo"), or is a transliteration table required?
- **Finding:** For pt-BR, **NFD + strip marks is enough.** It folds every pt-BR letter tested (ã õ á é í ó ú â ê ô à ç, upper and lower case). It also handles input that is already decomposed and `İ`, both of which broke the hand-written table. A table alone (B) is strictly worse: it is slower and misses already-NFD input (`sa-o-paulo`) and anything not listed in it. NFD fails only on letters with **no Unicode decomposition**: `ß æ œ ø ł đ þ` (and ligatures `ﬁ ﬂ`, fullwidth forms, which need NFKD). Those get dropped as before (`stra-e`, `r-sk-bing`, `sm-rrebr-d`, `uvre`). Variant C, **NFKD + strip marks + a ~13-entry table for non-decomposing letters**, got every Latin input right (`strasse`, `aeroskobing`, `lodz`, `oeuvre`, `da-nang`, `thingvellir`, `final-flow`, `sao1`). No variant handles non-Latin scripts (Cyrillic `Москва`, CJK `東京` → empty slug). That needs real transliteration (a library) or an empty-slug fallback, and it is a separate decision. Cost: A ≈ 1.35 µs/call, C ≈ 2.97 µs/call, current ≈ 0.54 µs/call. All are negligible for a slugger.
  - Recommendation: if inputs are pt-BR/Romance-language, use A. If any Germanic, Nordic or Slavic Latin text is plausible, use C. The table only *supplements* normalization and never replaces it. Decide separately what an all-non-Latin input should return (currently `""`).
- **Evidence:** `node assay.mjs` in the spike worktree (Node v22.23.5). Output (columns truncated to 18 chars by the printer):

```
input                      current            A nfd              B table            C hybrid
São Paulo                  s-o-paulo          sao-paulo          sao-paulo          sao-paulo
Ribeirão Preto             ribeir-o-preto     ribeirao-preto     ribeirao-preto     ribeirao-preto
Florianópolis              florian-polis      florianopolis      florianopolis      florianopolis
Maceió                     macei              maceio             maceio             maceio
Paraná                     paran              parana             parana             parana
Goiânia                    goi-nia            goiania            goiania            goiania
Açaí com Pão de Queijo     a-a-com-p-o-de-que acai-com-pao-de-qu acai-com-pao-de-qu acai-com-pao-de-queijo
Coração                    cora-o             coracao            coracao            coracao
ÁGUA DE COCO               gua-de-coco        agua-de-coco       agua-de-coco       agua-de-coco
Pinhões e Jabuticabas      pinh-es-e-jabutica pinhoes-e-jabutica pinhoes-e-jabutica pinhoes-e-jabuticabas
São Paulo (NFD input)      sa-o-paulo         sao-paulo          sa-o-paulo         sao-paulo
Straße                     stra-e             stra-e             stra-e             strasse
Ærøskøbing                 r-sk-bing          r-sk-bing          r-sk-bing          aeroskobing
Łódź                       d                  odz                od                 lodz
Œuvre                      uvre               uvre               uvre               oeuvre
İstanbul                   i-stanbul          istanbul           i-stanbul          istanbul
Đà Nẵng                    n-ng               a-nang             a-n-ng             da-nang
Smørrebrød                 sm-rrebr-d         sm-rrebr-d         sm-rrebr-d         smorrebrod
Þingvellir                 ingvellir          ingvellir          ingvellir          thingvellir
ﬁnal ﬂow                   nal-ow             nal-ow             nal-ow             final-flow
Ｓａｏ①                                                                                sao1
Москва
東京
café ☕                     caf                cafe               cafe               cafe
current   0.54 µs/call
A nfd     1.35 µs/call
B table   2.13 µs/call
C hybrid  2.97 µs/call
```

  C's code: `s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "")`, then map `{ß:"ss",æ:"ae",œ:"oe",ø:"o",đ:"d",ð:"d",þ:"th",ł:"l",ı:"i",ħ:"h",ŧ:"t",ŋ:"ng"}`, then the existing `[^a-z0-9]+ → "-"` tail.
- **Suggested temperature for the real piece:** forge. It is a small, pure function, but it changes the output of every existing slug (URLs and IDs built from them may change, e.g. `s-o-paulo` → `sao-paulo`). That needs test cases from the table above and a decision on migrating or redirecting existing slugs. Not ember, because of the compatibility impact. Not temper, because there is no I/O or concurrency risk.
- **Spike:** branch `assay/slug-accent-folding` at `/home/jarvis/.hermes/profiles/ultron/cache/scratch/assay-sample/slugger-assay-slug-accent-folding` (local only, deleted unless kept)
- **Date:** 2026-12-13, repository `slugger`
