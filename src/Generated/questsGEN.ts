/**
 * DO NOT EDIT AS THE SCRIPT BUILDS THIS FILE
*/

interface Quest {
    title: string;
    icon: string;
    stype: number;
    body: string;
}

export const Quests: Quest[] = [
    {
        title: `5.0.0 - 21`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Fixed: the Demonized Dreadlord never cast Vampiric Frenzy (it needed a research the map never grants); it now casts it for +100% attack speed.\n- Fixed: the creep ability Walk it Off did nothing; slowed creeps now take 0.5% less damage per creep level as its tooltip says (about 17% by wave 34), so slowed creeps and bosses are a little tougher.\n- Fixed: the mid-game rating panel sent the highest score whichever star you clicked; it now sends the star you picked.\n- Your first games now show an example maze automatically; once you have a few games behind you it stops. The action bar button and -maze still toggle it any time.`,
    },
    {
        title: `5.0.0 - 20`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Fixed: a tower you had told to attack (or ordered to cast) stopped shooting after you upgraded it, firing at nothing until you re-ordered it; it now wakes on its own, and the same when an upgrade is cancelled.\n- Fixed: the Storm Pandaren lost two of his six random spells - Flame Strike cast nothing and Fan of Knives missed; all six now fire.\n- Fixed: the Prawn's own 1000-damage attack never landed, because casting Water Spray ate every shot; a kept caster sprays instead, so her attack lands and the spray still hits.`,
    },
    {
        title: `5.0.0 - 19`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Hybrid Random is now a draft: it rolls two towers for each of the nine tiers and you pick one per tier, hovering to read each. Your build fills in the middle as you choose; Confirm locks it in and opens your build menu.\n- Elementalist is no longer offered by Random in Blitz.`,
    },
    {
        title: `5.0.0 - 18`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- A new adaptive difficulty: instead of a fixed multiplier it starts gentle and adjusts to how the team is doing - leak and it eases, keep clearing and it climbs, so you settle near your own edge. Each player pulls only a little around the team's level (nobody stuck on trivial or impossible), and the creep abilities ramp on their own.\n- Blitz is now always adaptive: the mode vote offers Classic and Blitz (Adaptive), and the host settings add Adaptive as a Blitz difficulty. Classic keeps its fixed difficulties (Normal to Extreme).\n- Fixed: creeps could roll nearly every ability when a game started before a difficulty was set.`,
    },
    {
        title: `5.0.0 - 17`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Fixed: killing a creep shows your gold again - each player sees the share they earned float up from the creep.\n- The scoreboard title is green in Classic mode and red in Blitz.`,
    },
    {
        title: `5.0.0 - 16`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Creep gold now splits 60% to the defender whose lane a creep spawned in and 40% to whoever kills it; an unheld lane gives the killer the whole bounty. You earn from your own creeps even when they leak downstream.\n- The sample maze button and -maze now show one simple example maze instead of three - a starting hint, not the answer; the rest is yours to build.\n- A "Warcraftmaul.com" team now appears in the lobby's team list.`,
    },
    {
        title: `5.0.0 - 15`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Range check draws a separate ring for each of a tower's attacks, so a tower with two shows both (the Death Tower), and a tower that doesn't attack shows none\n- The difficulty vote blends the average with the median, so a few hard votes pull a lobby up less\n- A unit shows only the upgrades the map can research, so a tower no longer lists a defence upgrade it can't take\n- Several tower descriptions corrected`,
    },
    {
        title: `5.0.0 - 14`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Observers watch without a lane, and their game ends by itself once every player has left\n- A game whose host doesn't play (a host bot, or a host who only observes) goes straight to the players' vote on mode and difficulty; no player is handed the host's choice`,
    },
    {
        title: `5.0.0 - 13`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Anti-juggle blockers (left where a tower is sold during a wave) go as soon as they guard nothing, not only at the end of the round: once opening one would change no creep's way to its checkpoint. A blocker in the second checkpoint's maze goes while the wave is still on its way to the first\n- When a tower is built during a wave, the creeps in that lane plan their way again around it\n- Fixed: Hybrid Random towers skipped the anti-block, anti-juggle and too-far-from-home checks, so a hybrid builder could close a lane completely\n- Fixed: losing the game paid the gold for completing the level\n- The sample maze button shows the three sample mazes in turn, one each click (a simple circle, a basic maze, a more advanced one), then hides it\n- Fixed: the Ancient Golem grew to many times its size; it now grows from small to its full size over its seven minutes of Growing Moss\n- Fixed: the Bronze Dragon Whelp, Drake and Dragon never cast their Slow`,
    },
    {
        title: `5.0.0 - 12`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Dormant Phoenix Egg: Awaken is free once the egg has 5 mana (it gains 1 a wave); before that, 250 gold skips the wait. Its button shows the price\n- Primals and Ascended show Power, a passive: what the tower does, its Attunement, what it has gained from the waves, Surges and Ascension, and its damage or burn now\n- Fixed: the Scorpasite (spawned by Parasitic Bite) now bites by itself; its autocast was off\n- Fixed: -repick left the towers you had built before it behind in the map's books (their cells stayed blocked in the maze)\n- Fixed: the Orc Peon's Angry, Angry Workers said it boosts a friendly unit for 15 seconds; it boosts the Peon itself for 10 (15 is its cooldown)\n- Decay Level 2, Moss and the Sapling can be sold\n- Purgatory, Decay, Tornado, Sandstorm, Wildfire, Bubbles, Mist, Blaze and the Level 2 Life and Air Runes say what they do`,
    },
    {
        title: `5.0.0 - 11`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Fixed: Elementalist towers sold for more than they cost (taking an element or fusing added gold that was never paid); Surge's gold now counts when a Primal is sold; a recharged rock sells for its Recharge's 8 gold\n- Elementalist: Plague, Low and High Tide, the Dormant Phoenix Egg, the Sapling and Tree, Moss, the Undead, the Corrupted Tree and the Depleted Rock say what they do (their mana counts waves or drinks), in their tooltips and in the recipe book\n- The Corrupted Tree's selection circle is the size of the other towers'\n- The Primals and Ascended show their own portrait (the Lich showed a ghoul), and no longer have a Siphon Energy button that did nothing; the Depleted Rock has a rock icon\n- Fixed: Sandstorm's, the Haboob's and the Endless Storm's multishot said 5 targets; it hits 7 (Sandstorm) and 8\n- Autocast abilities are on as a tower is built (Parasitic Bite, Bloodlust, Inner Fire, Raise Dead, Cold Arrows)`,
    },
    {
        title: `5.0.0 - 10`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Damage Engine 5.A by Bribe, in runi95's TypeScript port, now runs the map's damage (it ran 5.3)\n- Fixed: the Undead Acolyte, Night Elf Wisp, Cavern Turtle and Cavern Revenant skipped their on-hit effects early in a game, until some tower first hit several units with one attack\n- The race picker explains the random picks (Hybrid Random's +50 gold too) and has a guide for every Beginner race and the Elementalists\n- The scoreboard folds away while the race picker is open, so it no longer covers the race's description\n- Hybrid Random: the build menu sits on the right, above the command card`,
    },
    {
        title: `5.0.0 - 9`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Fixed: 9 Rocks used now turn into a Loot Bag (a stack of 9 never did)\n- Fixed: the Venom Tower picks a new random target for every attack (it hit each one twice in a row)\n- Fixed: the Undead Acolyte's frost attack now slows the ground units it hits (it only ever reached air units, which it cannot attack)\n- Cold Tower: always attacks the creep in range furthest along the path (by the ground it has left to walk, mazes included), the one closest to leaking, and its frost attack slows it, air or ground, by about a quarter. Many Cold Towers slow a creep no more than one does. Its splash now hits ground as well as air (200), and its range is 675`,
    },
    {
        title: `5.0.0 - 8`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- The recipe book is a Fusion Table: the six Runes against each other, a cell for each first fusion, and the Primals beside it with the Ascended each becomes\n- Stuck on the Primals? Find every first fusion and you may take one Primal recipe free, by clicking it in the book\n- The book remembers which Ascended you have made, across games`,
    },
    {
        title: `5.0.0 - 7`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Elementalist midgame: Purgatory burns 20 a second (Level 2: 150), Decay 15\n- Plague: a creep dying in your lane spreads a disease to the creeps around it, 50 a second for 5 seconds\n- Mist makes what it hits take 10% more magic damage for 10 seconds\n- Tornado's wind is now Updraft: your towers within 500 attack 20% faster (it no longer speeds creeps up)\n- Blaze and Bubbles turn back into Uncharged Runes instead of rock\n- Depleted Rocks can be Recharged into an Uncharged Rune for 8 gold, in place of Pay the Toll\n- Fixed: Sandstorm Level 2's tooltip said 5 targets; it hits 7\n- New Primal models from Hive Workshop: Sand Elemental by MiniMage and icewolf055, Al'Akir by Explobomb, Heart Crystal by Tranquil, Demigod Cenarius by FerSZ\n- Bubbles has its own icon: BTNBubbles by Golden-Drake`,
    },
    {
        title: `5.0.0 - 6`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Elementalist: grown towers gain Attunement every wave (+2% damage a level, up to 15) and keep it when they fuse\n- Primals: Siphon fuses two grown towers into one of six Primals, for gold: the Lich keeps the Undead's damage and grows every wave, the Thunderhead strikes air, the Haboob hits 8 targets, the Heart of Life kills bosses, the World Tree splashes ground waves, the Inferno burns everything near it\n- Surge buys a Primal Attunement, 60 gold a level, 10 at most; at Attunement 15 it Ascends: Lich King, Eye of the Storm, Endless Storm, Avatar of Life (half again against bosses), Nordrassil (roots every fifth attack) or Firelord\n- Discover the recipes: the first Siphon on an untried pair of grown towers shows what it makes, for free, and the next makes it. A pair with no recipe says so. The recipe book (action bar, or -book) lists what you have found; it is saved on your computer and loads in your next game\n- Thunderhead model: Pandarian Storm Spire by Remixer`,
    },
    {
        title: `5.0.0 - 5`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Fixed: Elementalist runes could never roll Life\n- Fixed: Loot Boxer tier 4-9 boxes always gave Rocks, and Rocks lost their charges\n- Fixed: Wyvern lightning skipped Navy's creeps and spared waves 34-35 instead of the bosses\n- Fixed: votekick could never pass; it now needs a majority\n- Fixed: the scoreboard wrote the first player over its header\n- Fixed: High Priest's Monsoon cancelled its attacks; Berserker and Flesh Golem never berserked\n- Fixed: Pay the Toll failed silently without 50 gold; Void Restoration did nothing\n- Fixed: Ice Troll Priest could Frost Nova dead creeps\n- Fixed: Alliance of Blades enchantment checks and refunds\n- Fixed: desyncs when a race was picked`,
    },
    {
        title: `5.0.0 - 4`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Buttons on the race, vote and settings panels react the moment you click, without waiting on the network\n- A vote ends as soon as everyone has voted\n- Creep abilities by difficulty: one per 100% above Normal (Medium 1, Hard 2, Extreme 3), and bosses get all ten\n- Venom Tower attacks a random enemy in range\n- Loot Boxer: higher tiers give fewer Rocks, tiers 7-9 none; every roll is logged (-log). Loot Boxer is random-only\n- Repick starts over: the same race again, or Hybrid Random after any pick\n- Shrine of Buffs is a secondary race, picked from its own tab once you have a race\n- The host can set mode and difficulty with -s (for host bots)`,
    },
    {
        title: `5.0.0 - 3`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Fixed: void fragments are refunded when a bought building is cancelled\n- Fixed: the last row of the Blue, Gray, Brown and Maroon lanes can be built on\n- Fixed: abilities broken in the rewrite (Void items, base damage of several towers, Draenei Seer, Ancient Protector, Hydralisk, Adventurer, Cavern Hermit, Pay the Toll)\n- Fixed: hybrid towers could be built on checkpoints\n- Fixed: Wyvern lightning range, Iron Golem spike directions\n- Fixed: Wild Shape handed 100 gold back\n- Fixed: the custom UI flickered under the mouse\n- Anti-block and anti-juggle are faster and cancel instantly\n- Host detection works on every platform, so host-only settings are reliable`,
    },
    {
        title: `5.0.0 - 2`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- -gray: when the gray lane is empty, take it over. Your towers, builders and units move with you and you become the last defender\n- When the gray player leaves, everyone is offered the lane. The first to take it moves there at once, or as soon as gray is clear of creeps\n- Range check: -range or the action bar button draws the attack range of any tower you select as a sharp ring at any size\n- Towers you build between waves sell for their full price until the next wave starts; once a wave is running, selling refunds 75% as before\n- Difficulty scales creep health and armor only (a hidden second multiplier is gone)\n- New loading screen`,
    },
    {
        title: `5.0.0 - 1`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- The map has been rebuilt from the ground up for Warcraft III 2.0 (new script engine)\n- Race selection is a panel: browse races by tier, read what each one does, then pick. The race shops are gone\n- Hybrid random gets a build menu with your nine rolled towers: B opens it, Q W E R A S D F Z X C pick a tower, Escape closes. Click the grid to build; hold shift to keep building and to queue towers behind the builder, shown as ghosts\n- The host picks game mode and difficulty, or hands it to a vote. Votes no longer block the screen; the difficulty vote runs while races are picked\n- New action bar: sample maze, claim towers, build menu, race selection, range check`,
    },
    {
        title: `4.4.2`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- Automatically prod stuck creeps\n- Give sligtly more to people with low kills in blitz\n- Remove [Hotkeys]\n- Fix file sizes\n- New action bar, with the example maze button, more buttons to come`,
    },
    {
        title: `4.4.0`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- New buttons for beginners to show an example maze\n- Show arrows for the paths enemies will take`,
    },
    {
        title: `4.3.2`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n- [Naxxramas] was added to the game\n- New Game mode BLITZ, fight continuous waves\n \nBalancing:\n- [Void Cult] Void Corrupter: Void Corruption damage reduced from 1200 to 800\n- [Void Cult] Added Mortal Coil and Void Minions\n- [Gnolls] Changed Gnoll Leader attack cooldown from 0.3s to 0.9s\n- [Dragons] Reworked the Green Dragon line\n- [Outland] Chaos Raider now back in Hybrid random\n- [Humans] Dalaran Guard Tower soft stat buff increasing it's attack speed\n- [Night Elves] Demonic Illidan increased attack speed and splash slightly\n- [Night Elves] Reduced the gold cost of Wisp from 8 to 6\n- [Dwarves] Removed Splash from Dwarf King while increasing his attack speed and damage (experimental)`,
    },
    {
        title: `4.3.1 - 2`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Nerfed [Summons] - Spirit Bear\n - Replaced [Outland] Chaos Raiders with a better balanced Anti-Air tower\n - [High Elven] Archer: Attack cooldown reduced from 1.00 to 0.40\n - [High Elven] Spellbreaker: attack cooldown reduced from 0.40 to 0.20, increased range from 400 to 800\n - [High Elven] Sorceress: removed the minimum attack range, increased Phoenix Protection damage from 75 to 100\n - [High Elven] various changes on tower soft stats\n - [Demon] Summoning Shrine can't stun Archimonde permanently anymore\n - Buffed CRAB OF DEATH similar to Archimonde\n - Added bonus wave 37, credit to Kwaliti for the model\n - [Corrupted N.Elves] Corrupted Shandris reworked\n - [Corrupted N.Elves] Corrupted Warden: price reduced from 900 to 650\n - [Arachnid] Acid Spitting Spider: increased damage against air from 80 to 125`,
    },
    {
        title: `4.3.1 - 1`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Fix a desync related to Timed Action towers\n - New command -buildings <colour> (Get list of a players hybrid towers) so you can beg even more\n - Added proper anti-juggle\n - All desyncs should be fixed\n \nBalancing:\n - New formula for calculating difficulty armour and hitpoints\n - Lives are now reduced based on HP % left on leaked mobs (max values: 5% normal, 10% champion)\n - Goblin Blademaster now attacks air like the tooltip states\n - clarified Ice Troll Joker description, as it does need a slow to work`,
    },
    {
        title: `4.3.0`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Remove the leaver desync\n - Fix a desync related to Scavenger getting items\n - You can now once again -deny/allow/allowall/denyall\n - When you are denied from a players area, there will be a coloured tower telling you so.\n - You can now select disabled towers to reenable them\n - All timed based towers no longer share 1 timer\n\nBalancing:\n - Ogre Lord now has splash range of 200 (ThaOneSmutje)\n - Uncharged Runes no longer recieve more than 2 options when claimed (ThaOneSmutje)\n - Fix a bunch of Elementalist towers\n - Remove dormant pheonix egg mana requirement\n - Changed Archimondes armor type to Hero\n - Tinker, Naga Slave and Bronze Dragon can't stun Archimonde anymore`,
    },
    {
        title: `4.2.8`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - When a player leaves, do not desync.\n - Added 3 event systems, to avoid such desyncs in the future\n - General stability improvements\n\nBalancing:\n - Moonstrom (Moon Light) now adds its 800 dmg every 10th attack`,
    },
    {
        title: `4.2.7`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - When a player leaves, proper cleanup should now happen\n - Implemented an event queue system, to avoid lag when a lot happens\n - No longer will all abilities trigger when 1 tower does an attack\n - -allow/deny <colour> and -allowall/denyall\n\nBalancing:\n - Increased Void Worshipper limit from 30 to 40 towers.`,
    },
    {
        title: `4.2.6`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Stability and performance improvements`,
    },
    {
        title: `4.2.5`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Add advanced logging to file\n - Fixed an issue were no void fragments were ever generated`,
    },
    {
        title: `4.2.4`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Attempt to mitigate some desyncs`,
    },
    {
        title: `4.2.3`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - You can now watch replays`,
    },
    {
        title: `4.2.1`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Notes:\n    This update, is a complete remake of the map, every trigger has been rewritten in a new language.\n    There is countless updates, but these are the most noticeable.\n    Report any bugs found at https://maulbot.com/\nUpdates:\n - Anti-Block is now pretty much unbeatable\n - New actual Anti-Juggle [Its disabled because of a bug]\n - There should be a lot less lag\n - Added new command -maze to show you example mazes`,
    },
    {
        title: `4.1.2 - 2`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - All towers now share the same ground texture\n - Fixed a bug where the Ice Troll Emperor could kill friendly summoned units\n - Fixed another bug where people could block\n - Removed outdated towers from hybrid\n - Goblin Sapper (now '80' gold, explodes more for more damage)\n - Forsaken Necromancer (now '75' gold)\n - Forsaken Solider (Attacks slower, less damage)\n - Forsaken Archer (Higher damage)\n - Forsaken Mage (Higher damage)\n - Champion waves (9, 14, 19...) have been greatly buffed\n - Anti-air towers rebalanced for new air\n - Fixed a bug where half of blue spawns would skip yellow\n - Rebalanced all races around 200% difficulty`,
    },
    {
        title: `4.1.2 - 1`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Created a new advanced race The Elementalists\n - Goblins can now be Hardcore Randomed\n - Gave builders an ability that makes creeps move\n - Changed how we write these quests\n - Hybrid random now only gives you one weeiz.\n - Added anti-stuck ability\n - Reworked Unique\n - Added proper tooltips to [Hybrid] towers\n - Added hotkeys to [Hybrid] towers\n - Changes to [Hybrid] - Sniper towers\n - Minor Changes to other [Hybrid] Towers\n - Air now spawns like normal waves`,
    },
    {
        title: `4.1.1 - 2`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\nBugfixes and Adjustments\n - Dragon Egg 15 gold -> 20 gold (now a tier 2 tower in Hybrid Random).\n - Blue Dragon Whelp and Drake: Lower attack speed, and ground damage. Whelp now 40 gold instead of 35.\n - Green Dragons: Attack speed and damage up for all. Whelp now 15 gold instead of 20.\n - Chimaeras now lose life properly again\n - Gnoll Poacher: Damage from 500 -> 250\n - [Galaxy] Star Shooter now has a multi-target attack. Damage lowered by 1. AttackSpeed decreased by .1\n - Mutated Frog now sells for the correct amount\n - Fixed description for Beast of Arrrgh!\n - Kick command now closes spawn and removes towers of kicked player\n - Added damage % to armor type descriptions as well as a quest log below the Bugs & Suggestions quest\n - Removed the critical strike item from Ancient Protector\n - fixed several bugs with the votekick command`,
    },
    {
        title: `4.1.1 - 1`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\nReworks and Overhauls\n - UFF has been reworked completely into [Forsaken].\n - Chaos Orcs has been rethemed into [Outland].\n - [Outland] has had Chaos Shrine, Chaos Kodo, Chaos Pool, and Grom removed.\n - Aforementioned units are now found in the Secondary Race selector as the [Shrine of Buffs]\n - [Outland] has been massively buffed and has a new ultimate tower: Magtheridon\n\n`,
    },
    {
        title: `4.1.0`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Fixed broken secondary attacks\n - Fixed armour types on enemies\n - Fixed some possible ways to block creeps\n - New loadingscreen with new team members name\n - Fixed bugged goblin mine\n - Fixed some spelling\n - Added Splash to Dragon Towers Missile Targets\n - Fixed Health Regen on Void and Arachnid\n - Fixed Hybrid Random\n - Fixed broken secondary attacks on UFF Archer, and UFF Banshee\n - Fixed Goblin Blademaster's MirrorImage not working\n - Fixed a problem with units spawning and not moving`,
    },
    {
        title: `4.0.9`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Updated the damage engine from v3.8.0.0 to v4.0\n - Made the checkpoints unbuildable, there was far too many people abusing the buildable checkpoints\n - Hopefully fixed the Divine Shield\n - Changed a lot of the tower missiles to prevent desync issues\n - Fixed the spam Stop on Naga Slave abuse\n - Increased the cost of the Night Elf Ancient Protector from 150 to 250\n - Added descriptive text to Countess' buildings\n - Added the send command as an alias for give\n - Fixed a bug where darkgreen could block his spawn\n - Rebalanced the Gnoll race\n - Buffed Marine's damage from 5-5 to 7-7\n - Reworked dragons and goblins\n - Fixed Worker's Union autocast\n - High Elf Farm towers are no longer affected by -dt\n - Added a -votekick <color> command\n - Fixed a bug where Alliance of Blades would give you the wrong level 4 item after using the Merchant`,
    },
    {
        title: `4.0.8`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Space Runner now has the correct attack speed\n - the -dt command no longer disables upgraded Arachnid towers\n - Alliance of Blades can no longer trade items with non-Alliance towers\n - Fixed some memory leaks\n - Flying units should no longer be detected by the anti-juggle system\n - Created the -give <color> <amount> command\n - Reworked Obsidian Statue\n - Slightly buffed the Human Cold Tower\n - Reworked the Ice Troll Tribe\n - Disabled the Dragon Turtle as it caused desyncs\n - Cripple Aura should lag a bit less now\n - Calmed down the desync and lag issues\n - Fixed a few anti-block problems\n - Fixed Adult Green Dragon and Wyvern not working on wave 32`,
    },
    {
        title: `4.0.7`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Various tooltip corrections\n - Changed Cavernous Creatures mana transfer slightly\n - Removed Arachnes roar ability\n - Fixed an exploit with ents spawned by corrupted ancient tower\n - Fixed fallen archer hitting friendly air units\n - Chaos Blademaster is now affected by Forest Troll Emp aura\n - The goblin tesla coil no longer has a BOOM factor\n(GenoHacker)\n - Fixed hybrid someitmes missing a tower`,
    },
    {
        title: `4.0.6`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Fixed Cavern Hydra attack\n - Fixed Cavern Hydra sell value\n - Lazy Fix for cavern turtle using all its mana on its ability\n - Angel Warrior hotkey is now Q`,
    },
    {
        title: `4.0.5`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - The disable tower system has been re-enabled and works properly\n - Replaced Hydra Swamp race with Cavernous Creatures race\n - Increased Death Tower Death Strike chance to 20%\n - Increased Wisp Explosion Aoe to 800\n - Buffed Forest Troll Joker aura slightly\n - Buffed Summons Avatar of Vengeance\n - Buffed Gnolls Tier 1 tower\n - Changed the hotkey of all Tier 1 hotkeys that werent Q, to Q\n - Disabled Shrine of Ultron race\n - Disabled Dark Troll race`,
    },
    {
        title: `4.0.4`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Changes to the Ancient Protector and items generated by it\n - Changed the icons of several buffs\n - Changed the icon for Mazing Tower\n - Changed Spirit Hawk attack speed to correct value\n - Changed price of Hydra Hatchling to 8 gold\n - Gave Sylvanus Windrunner [High Elves] a projectile, also reduced projectile speed and slightly increased attack speed\n - Fixed Naga Slave spells not triggering\n - Fixed Arachnid Regen Aura and Roar not affecting spiders\n - Corrected coloring and level indicator on God Wand and God Luck items\n - Cracked Barrel will now spawn 2 spiderlings\n - Buffed Rexxar and his summons`,
    },
    {
        title: `4.0.3`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Fixed not getting a builder when picking Night Elf`,
    },
    {
        title: `4.0.2`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - reworked Night Elves\n - increased range of Thrall's forked lightning\n - decreased Draenei Seer's damage\n - fixed Worker's Union Wisp not autocasting\n - fixed Mild Mannered Chris not autocasting\n - fixed Felguard's autocasting\n - changed Cold Tower's attack to magic\n - (thanks GenoHacker)\n - fixed Morning Person and Walk it Off (effects were 10x stronger than intended, ooops!)`,
    },
    {
        title: `4.0.1`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - Alliance of Blades and the Void Cult should now work better\n - fixed Spirit Bear's cost\n - fixed Worker's Union's Orc Peon\n - fixed Forest Troll Emperor's damage boost\n - fixed Dark Green's spawn\n - fixed Maroon's block detection\n - fixed several broken creep buffs\n - added new creep buffs`,
    },
    {
        title: `4.0.0 - 2`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - added effects to all Alliance of Blades items\n - fixed a bug where grey's Fel Hounds didn't spawn\n - made it easier to level up items later for Alliance of Blades\n - buffed Moonlight's Moonstorm ability\n - removed damage boost from Massive Blow\n - nerfed Ogre Magi's damage from 500 to 350 and splash was lowered from 500 to 400\n - lowered Ancient Golem's damage increase from +100 damage every minute to +75\n - heavily nerfed the Chaos Boar's damage\n - fixed Chaos Grunt's damage (his DPS was way below average due to a calculation error I made when I reworked the race)\n - reduced Chaos Pool's attackspeed buff from 100% to 60%\n - massive pathing update and flawed block detection added`,
    },
    {
        title: `4.0.0 - 1`,
        icon: `ReplaceableTextures\\CommandButtons\\BTNAmbush.blp`,
        stype: 0,
        body: `Updates:\n - fixed Green and Teal's broken spawns\n - created a simple anti-juggle\n - created a script that detects rogue enemies then tries to correct their bad behaviour\n - reworked Orc Stronghold\n - reworked Dwarf King tower\n - (GenoHacker)\n - fixed God's Book\n - changed God's Luck description\n - Alliance of Blades attack speed and damage auras of different levels should now stack`,
    },


   {
        title: 'Commands',
        icon: 'ReplaceableTextures\\CommandButtons\\BTNReplay-Loop.blp',
        stype: bj_QUESTTYPE_OPT_DISCOVERED,
        body: 'List of in-game commands\n\n|cffffcc00-waves|r (shows you information about every wave)\n|cffffcc00-air|r (tells you when air waves are coming)\n|cffffcc00-boss|r (Tells you when boss waves are coming)\n|cffffcc00-champion|r (tells you when champion waves are coming)\n|cffffcc00-light|r (tells you when light armored waves are coming)\n|cffffcc00-medium|r (tells you when medium armored waves are coming)\n|cffffcc00-heavy|r (tells you when heavy armored waves are coming)\n|cffffcc00-fortified|r (tells you when fortified armor waves are coming)\n|cffffcc00-hero|r (tells you when hero armored waves are coming)\n|cffffcc00-sellall|r or |cffffcc00-sa|r (sells all towers given to you when a player left)\n|cffffcc00-claim|r (claims ownership of all towers built in your area.)\n|cffffcc00-s [mode] [difficulty]|r (host only, before the game starts: n/normal, b/blitz or d/debug, and a difficulty from 100 to 400)\n|cffffcc00-start|r (Debug mode only: starts the current wave)',
    },
    {
        title: 'Commands 2',
        icon: 'ReplaceableTextures\\CommandButtons\\BTNReplay-Loop.blp',
        stype: bj_QUESTTYPE_OPT_DISCOVERED,
        body: 'List of in-game commands\n\n|cffffcc00-deny <color>|r (denies the specified color access to your spawn and gives their towers to you)\n|cffffcc00-allow <color>|r (allows the specified color access to your spawn)\n|cffffcc00-denyall|r (denies access to your spawn for all players)\n|cffffcc00-allowall|r (allows access to your spawn for all players)\n|cffffcc00-zoom <value>|r (zooms your camera out)\n|cffffcc00-buffs|r (gives detailed information about creep buffs)\n|cffffcc00-dt/-disabletowers|r (disables your basic tier 1 tower that sell for 10 or less gold)\n|cffffcc00-give <color> <amount>|r (gives the specified color a specified amount of gold)\n|cffffcc00-votekick <color>|r (starts a votekick for the specified color)\n|cffffcc00-buildings <colour>|r (lists a player\'s hybrid towers)',
    },
    {
        title: 'Commands 3',
        icon: 'ReplaceableTextures\\CommandButtons\\BTNReplay-Loop.blp',
        stype: bj_QUESTTYPE_OPT_DISCOVERED,
        body: 'List of in-game commands\n\n|cffffcc00-race|r (opens or closes the race selection)\n|cffffcc00-build|r (opens or closes the hybrid build menu)\n|cffffcc00-range|r (toggles range check: select a tower to see its attack range)\n|cffffcc00-gray|r (takes over the gray lane when nobody holds it; your towers, builders and units move with you)\n|cffffcc00-maze 1|r, |cffffcc00-maze 2|r, |cffffcc00-maze 3|r (shows a sample maze in your lane; |cffffcc00-maze none|r removes it)\n|cffffcc00-host|r (shows who the game host is)',
    },
    {
        title: 'Bugs & Suggestions',
        icon: 'ReplaceableTextures\\CommandButtons\\BTNReplay-Play.blp',
        stype: bj_QUESTTYPE_OPT_DISCOVERED,
        body: 'If you find a bug or want to suggest a change or feature for our map please post it on maulbot.com and our developers will happily look into it!\n(Please make your post detailed so it\'s easier for us to find the bug or implement your feature)',
    },
    {
        title: 'Armor types',
        icon: 'ReplaceableTextures\\CommandButtons\\BTNHumanArmorUpOne.blp',
        stype: bj_QUESTTYPE_OPT_DISCOVERED,
        body: 'Unarmored takes 150% damage from piercing attacks and 150% damage from siege\nLight takes 200% from piercing and 125% from magic attacks\nMedium takes 150% damage from normal, 75% from piercing, 75% from magic and 50% from siege\nHeavy armor takes 200% damage from magic attacks\nFortified takes 70% from normal, 35% from piercing, 35% from magic, 150% from siege and 50% from hero\n\nAnything unmentioned deals the standard 100% damage',
    },


];
