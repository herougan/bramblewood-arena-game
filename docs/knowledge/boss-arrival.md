# A boss comes in

**Question:** what makes a boss's arrival feel big, how long may it take, and what happens on the second try? (BOSSIN, 2027-01-01)

**How far this goes:** three searches on 2027-01-01. The search tool gave **titles and links only; no page was read**. What we do rests on our own rules and films.

| Source | What its title says | Question for a reader |
|---|---|---|
| [How to design a boss intro that builds anticipation](https://bugnet.io/blog/how-to-design-a-boss-intro-that-builds-anticipation) | An intro is there to build anticipation | Which steps, and how long each? |
| [Boss Banner, TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Main/BossBanner) | A banner with the boss's name is a known form | Which card or pixel games use one? |
| [8 sure ways to tell a boss fight is coming](https://www.gamesradar.com/au/8-sure-ways-tell-boss-fight-coming) | Players know the signs beforehand | Which signs come before the fight? |
| [Dissecting Design: Cuphead](https://www.gamedeveloper.com/design/dissecting-design-cuphead) · [Frustration in Hollow Knight and Celeste](https://dogatekin.github.io/blog/game-frustration) | Retrying is a subject of its own | How fast is the second try? |
| [Hearthstone's Deathwing finally gets the animation it deserves](https://pcgamer.com/deathwing-finally-gets-the-animation-it-deserves) | Players notice when a big card arrives plainly | What was added? |

Added 2027-01-02 (BIGBOSS1, four more searches, titles and links only, no page read):

| Source | What its title says | Question for a reader |
|---|---|---|
| [Casting a Shadow: why did everyone forget how to communicate scale?](https://medium.com/@J_Rosenfield/casting-a-shadow-why-did-everyone-forget-how-to-communicate-scale-b515b9ed3a12) · [The first Shadow of the Colossus fight is a masterpiece](https://kotaku.com/the-first-shadow-of-the-colossus-fight-is-a-masterpiece-1746770936) | Scale has to be shown, and that game is the example | Does the small figure stay in the same shot? |
| [How to create a fake 3D image effect with WebGL](https://tympanus.net/codrops/2019/02/20/how-to-create-a-fake-3d-image-effect-with-webgl/) · [fake3d, its code](https://github.com/akella/fake3d) | One picture and a depth map can look deep | How far may it move before edges smear? (ours: below) |
| [How Studio MDHR builds a Cuphead boss](https://gameinformer.com/feature/2022/12/27/how-studio-mdhr-builds-a-cuphead-boss) | The makers tell it themselves | How long does the title card stand? |
| [Slay the Spire 2: bosses intro guide](https://sts2.untapped.gg/en/guides/bosses-intro) | Its bosses get an introduction of their own | Picture, or the boss on the field? |

**What we learned (our own measures):** one painting and a 6 KB depth map (160 KB) beat cut-out layers: no holes to paint. It holds while a spot moves less than the soft edge of the map is wide: 24 px over a 5 px edge tore the stalactites, 13 px of softness healed them.

## What it means for us
1. The size of the arrival tells the size of the fight (`fanfare.md`): boss, mini-boss, second time.
2. Not dark first: a picture that starts black reads as a picture that did not load (owner, 01-01 14:11, BOSSIN2). Anticipation is the fall itself: stretch, squash, settle.
3. It never blocks: a tap clears it, the tap still does its job, and the second time in a visit it is the name alone.
4. A big boss (every 20th map) gets a painting with our small otter in the same picture: the otter tells the size, so no crop may lose it.

## Not found
Any measured length of a boss intro, and what share of players skip one.
