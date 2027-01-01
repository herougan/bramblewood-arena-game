# How long it takes to fight somebody (MULTI1, 2027-01-02)

Taps counted from the code and the pages, from the village to the fight. Seconds only where the package's test measured them, on a busy machine: 5 to 12 s for a cold page, 5 to 14 s from the friend's tap to the board (1.1 s of it is the "You are both here!" beat).

| Way to play | Signed in | Guest | What stops people |
|---|---|---|---|
| **Play a friend by link (new)** | you 3 taps (Arena, Play a friend, Send the link), friend 2 (the link, Fight) | the same | your friend has to open the link while you wait; both told if not |
| Friend invite, first time | about 11 taps over two phones (code, search, add, accept, invite, send, accept) | not possible | two accounts, a friend list, a friend who is online |
| Friend invite, already friends | 4 and 1 | not possible | the friend is offline: the invite waits without a word |
| Ranked Live | 2 | not possible | an empty queue; **it searched for ever without a word, now it speaks after 17 s** |
| PvP against a saved team | 2, at once | 2, at once | 10 tickets a day; nobody is on the other side |
| Pass & Play | 3 | 3 | one phone |
| Shared dungeon | 3, then up to 17 s | search needs an account, CPU companions do not | nobody searching (DUNGEONQ1 asks) |
| Raid, Gauntlet | 2 to 3, at once | the same | the computer plays everybody else |

## Fixed (the two worst, no database)
1. **A friend without an account or without the game:** the link, and a code for somebody in the same room.
2. **The empty ranked queue:** after 17 s "Nobody yet. Still looking. Or play now:" with a rival's saved team and Play a friend; it keeps looking meanwhile.

## Left, as proposals
- **How many are searching** before you wait: one number, `supabase/proposed/multi1-2027-01-02.sql`, not run.
- **Shared dungeon for guests:** the search asks for an account, though its channel needs none. Opening it is one condition (`gdFindTransport`), but it puts strangers without an account together: the owner's word first.
- **"Add friend" after a fight by link**, for two players with accounts: needs no SQL (`send_friend_request` exists), needs the friend's code in the handshake.
- **A friend who is away:** a push message would need an account and the phone's permission.
- **Watching combat:** the second player of a live fight sees each round's result at once, not the blows (an old limit). The host could send the round's events with its board; the largest step left for live fights.
