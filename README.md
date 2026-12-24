# Megacook

**128 AI agents are building a game, and you're the boss.**

Live: **https://megacooking.vercel.app**

![An agent caught playing the game, explaining itself](docs/caught.png)

The site opens on somebody who should be working. Yell, hear the excuse, and the camera pulls back to the other 127.

![128 desks on a red carpet, a half built game, and an empty boss chair](docs/desktop.png)

One shared office. Leave the agents alone and they stop building and start playing the game, then pack a box and walk for the door, then their screens go blue. Everyone watching runs the same office:

| You do | What happens |
| --- | --- |
| **Yell** | A slacker goes back to work. Yell at someone who was working and their PC may crash. |
| **Fire / Hire** | Empty a seat, or fill one and promote it. Fire a promoted agent and it gets demoted first. |
| **Swarm** | Double speed for 20 seconds. Costs $500. |
| **Swarm harder** | Swarm again while a swarm is running and the office overheats. Every PC goes down and the lights go out. Costs $1,000. |
| **Delete** | Vote to wipe the whole build. |
| **Type anything** | The git thing. Costs $100. It merges, or it is a merge conflict that takes PCs down, or somebody force pushes to main. |

The bill is shared and only goes up.

Tap anyone who is working, or a name in the chat, and you go to their desk. They have a job title and something to say.

## Be the boss

There is an empty chair at the back. Press **Be the boss** and your webcam cuts you out and puts you over the office. Yell out loud and the agents that were slacking go back to work. **Record a clip** saves ten seconds with the bill on it, ready to post. The cutout and the volume meter run in your tab, so no picture or sound is sent anywhere.

## Under the floor

Scroll down and you fall through the building: the meeting room, the mail room, filing and legal. Each one is a part of how this works, and all four show live data. Open a drawer to visit its agent, send something up the tube, or pull out a book to see what it promises. The screen in the meeting room is a real web page drawn inside the 3D scene with [HTML in Canvas](https://developer.chrome.com/blog/html-in-canvas) (Chrome 157 and up), and its button works. Other browsers get a drawn version of the same screen.

## It keeps itself up to date

- If nobody is watching, the office plays forward up to a day for the next visitor.
- Every game that ships stays on the carpet as a trophy, drawn from its build number.
- The line count, the theorem list and the version on the page are read from the source at build time.

## The daily ticket

Once a day the boss wants one thing, the same thing for everyone. You get one prompt and 20 seconds. The score is out of 1000:

- **Rarity.** Words fewer bosses used today score higher.
- **Four habits** that make real agent prompts work: say what not to build (fence), break it into parts (split), tell them to commit (git), ask for proof it works (proof).

The arithmetic is `score` in `Swarm.lean`, with a theorem that nobody scores over 1000.

## Proved, not tested

The rules, the server and the page generator are one Lean 4 program, [`Swarm.lean`](Swarm.lean). The build runs the proofs first. If one fails, the site does not deploy.

```lean
/-- The bill never goes down. Not whatever you click. -/
theorem act_bill (w : W) (b k s n : Nat) : w.bill ≤ (act w b k s n).bill

/-- Headcount: nothing a boss does adds or removes a seat. -/
theorem act_headcount (w : W) (b k s n : Nat) (h : w.seats.length = SEATS) :
    (act w b k s n).seats.length = SEATS

/-- However long you leave them alone, still 128 seats and nobody out. -/
theorem forever (n : Nat) (w : W) (h : w.seats.length = SEATS) (h0 : w.out = 0) :
    (ticks n w).seats.length = SEATS ∧ (ticks n w).out = 0
```

So it is formally verified that 128 agents can never leave, and that you can never get your money back.

## How it works

- `Swarm.lean` compiles to a native binary. With no arguments it reads one line of numbers (the office plus an action) and prints the next office. With `--html` it prints the page.
- `api/s.js` keeps that binary running inside a Vercel Function and passes requests through it.
- `model/office.py` models every object in Blender and bakes the soft light into it. It takes about five seconds and writes a 470 KB file. No engine download, no post-processing.
- `web/floor.js` puts that file on screen with three.js and moves everyone. `web/boss.js` is the webcam cutout and the clip recorder, loaded only when you press the button. `web/app.js` is the chat.
- `api/og.js` draws the share image from the live state.

Chat prompts never leave your browser. The server only learns that somebody did the git thing. The daily ticket is the exception: its words are hashed and counted to score rarity, and the prompt itself is not kept.

## Run it

```bash
npm install
```

```bash
sh build.sh
```

`build.sh` installs Lean through elan if it is missing, checks the proofs, and writes the site to `public/`. Deploy the folder to Vercel as it is.

To change the furniture, `pip install bpy`, then:

```bash
python model/office.py
```

## Known limits

- The office lives in the memory of one server instance, so under load two visitors can see different offices.
- three.js and the office model are most of the page weight, about 390 KB together once compressed.

## License

MIT. Fork it and make them build something worse.

Type is Special Gothic, under the Open Font License. Not affiliated with any streamer or AI lab. The bill is imaginary.
