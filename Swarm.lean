/-! Megacook: the office. Every rule of the floor is in this file, and so are the proofs. -/

inductive St | cook | slack | esc | down | empty
  deriving DecidableEq, Repr

structure Seat where
  id : Nat
  st : St
  lvl : Nat
  t : Nat

structure W where
  build : Nat
  prog : Nat
  bill : Nat
  tick : Nat
  seed : Nat
  shipped : Nat
  wiped : Nat
  caught : Nat
  out : Nat
  swarm : Nat
  git : Nat
  seats : List Seat
  votes : List (Nat × Nat)
  log : List (Nat × Nat × Nat)

def SEATS := 128
def TARGET := 300000
/-- If nobody watches, the office still works. The next visitor gets up to a day of it, played forward. -/
def CATCHUP := 86400

def fresh : List Seat := (List.range SEATS).map fun i => ⟨i, .cook, 0, 0⟩

def rnd (seed tick id k : Nat) : Nat :=
  let x := (seed * 2654435761 + tick * 40503 + id * 97 + k * 7919 + 12345) % 4294967296
  let y := (x * 1103515245 + 12345) % 4294967296
  (y / 65536) % 1000

/-- One second of one agent. Left alone it drifts: cook → slack → escape attempt → crash → reboot. -/
def seatTick (seed tick : Nat) (s : Seat) : Seat :=
  let r := rnd seed tick s.id 1
  match s.st with
  | .cook => if r < 9 then { s with st := .slack, t := 0 } else if r < 11 then { s with st := .esc, t := 0 } else { s with t := s.t + 1 }
  | .slack => if s.t > 90 && r < 30 then { s with st := .esc, t := 0 } else { s with t := s.t + 1 }
  | .esc => if s.t ≥ 45 then { s with st := .down, t := 0 } else { s with t := s.t + 1 }
  | .down => if s.t ≥ 30 then { s with st := .cook, t := 0 } else { s with t := s.t + 1 }
  | .empty => s

def gain (boost : Nat) (s : Seat) : Nat := match s.st with | .cook => (1 + s.lvl) * boost | _ => 0
def cost (s : Seat) : Nat := match s.st with | .cook => 3 * (1 + s.lvl) | .slack => 3 | .esc => 5 | .down => 1 | .empty => 0
def loss (s : Seat) : Nat := match s.st with | .esc => if s.t ≥ 45 then 40 else 0 | _ => 0
def sum (f : Seat → Nat) (l : List Seat) : Nat := l.foldl (fun a s => a + f s) 0
def push (w : W) (e : Nat × Nat × Nat) : List (Nat × Nat × Nat) := (e :: w.log).take 10

/-- One second of the whole floor. -/
def tick1 (w : W) : W :=
  let now := w.tick + 1
  let boost := if now ≤ w.swarm then 2 else 1
  let p := w.prog + sum (gain boost) w.seats - sum loss w.seats
  let done := p ≥ TARGET
  let lost := w.seats.find? (fun s => loss s > 0)
  let lg := match lost with | some s => push w (12, s.id, now) | none => w.log
  { w with
    tick := now
    bill := w.bill + sum cost w.seats
    prog := if done then 0 else p
    build := if done then w.build + 1 else w.build
    shipped := if done then w.shipped + 1 else w.shipped
    seats := if done then fresh else w.seats.map (seatTick w.seed now)
    votes := if done then [] else w.votes
    log := if done then ((10, w.build, now) :: lg).take 10 else lg }

def ticks : Nat → W → W
  | 0, w => w
  | n + 1, w => ticks n (tick1 w)

def seatAct (kind r : Nat) (s : Seat) : Seat :=
  match kind, s.st with
  | 0, .slack => { s with st := .cook, t := 0 }
  | 0, .esc => { s with st := .cook, t := 0 }
  | 0, .cook => if r < 200 then { s with st := .down, t := 0 } else s
  | 1, .empty => s
  | 1, _ => if s.lvl > 0 then { s with lvl := s.lvl - 1 } else { s with st := .empty, lvl := 0, t := 0 }
  | 2, .empty => { s with st := .cook, lvl := 0, t := 0 }
  | 2, .cook => if s.lvl < 3 then { s with lvl := s.lvl + 1 } else s
  | _, _ => s

def price (kind : Nat) (s : Seat) : Nat :=
  match kind, s.st with
  | 2, .empty => 5000
  | 2, .cook => if s.lvl < 3 then 20000 * (s.lvl + 1) else 0
  | _, _ => 0

def event (kind r : Nat) (s : Seat) : Nat :=
  match kind, s.st with
  | 0, .slack => 1 | 0, .esc => 2 | 0, .cook => if r < 200 then 3 else 0
  | 1, .empty => 0 | 1, _ => if s.lvl > 0 then 17 else 4
  | 2, .empty => 5 | 2, .cook => if s.lvl < 3 then 6 else 0
  | _, _ => 0

/-- The git thing, per agent: in a merge conflict one cooking agent in four loses its PC. -/
def gitSeat (seed tick : Nat) (s : Seat) : Seat :=
  match s.st with
  | .cook => if rnd seed tick s.id 9 < 250 then { s with st := .down, t := 0 } else s
  | _ => s

/-- Over-swarm: every PC that has somebody at it goes down at once. -/
def overSeat (s : Seat) : Seat := match s.st with | .empty => s | _ => { s with st := .down, t := 0 }

def cooks (s : Seat) : Nat := match s.st with | .cook => 1 + s.lvl | _ => 0
def downs (s : Seat) : Nat := match s.st with | .down => 1 | _ => 0

/-- A boss does something. kind: 0 yell, 1 fire (a promoted agent is demoted first), 2 hire or promote,
    3 swarm (swarm again while one is running and the whole office overheats), 4 vote to delete everything,
    5 do the git thing: 60% it merges, 28% merge conflict, 12% somebody force pushes to main. -/
def act (w : W) (boss kind seat n : Nat) : W :=
  let r := rnd w.seed w.tick seat (boss % 1000 + 2)
  let tgt := w.seats.find? (fun s => s.id = seat)
  let ev := match tgt with | some s => event kind r s | none => 0
  let pr := match tgt with | some s => price kind s | none => 0
  let canSwarm := kind = 3 && w.tick ≥ w.swarm + 60
  let over := kind = 3 && w.tick < w.swarm
  let canGit := kind = 5 && w.tick ≥ w.git + 5
  let g := rnd w.seed w.tick 500 (boss % 1000 + 3)
  let gev := if canGit then (if g < 600 then 13 else if g < 880 then 14 else 15) else 0
  let hit := w.seats.map (gitSeat w.seed w.tick)
  let gn := if gev = 13 then sum cooks w.seats else if gev = 14 then sum downs hit - sum downs w.seats else w.prog / 10
  let vs := if kind = 4 then (boss, w.tick) :: w.votes.filter (fun v => v.1 ≠ boss && v.2 + 60 ≥ w.tick) else w.votes
  let wipe := kind = 4 && vs.length ≥ 3 + n / 4
  let ev2 := if wipe then 9 else if kind = 4 then 8 else if over then 16 else if canSwarm then 7 else if kind = 5 then gev else ev
  { w with
    bill := w.bill + (pr + (if canSwarm then 50000 else 0) + (if over then 100000 else 0) + (if canGit then 10000 else 0))
    caught := if ev = 2 then w.caught + 1 else w.caught
    swarm := if canSwarm then w.tick + 20 else if over then w.tick else w.swarm
    git := if canGit then w.tick else w.git
    prog := if wipe then 0 else if gev = 13 then w.prog + 40 * gn else if gev = 15 then w.prog - gn else w.prog
    build := if wipe then w.build + 1 else w.build
    wiped := if wipe then w.wiped + 1 else w.wiped
    votes := if wipe then [] else vs
    seats := if wipe then fresh else if kind < 3 then w.seats.map (fun s => if s.id = seat then seatAct kind r s else s) else if over then w.seats.map overSeat else if gev = 14 then hit else w.seats
    log := if ev2 = 0 then w.log else push w (ev2, if kind = 5 then gn else seat, w.tick) }

/-! ## Proofs. Lean checks these every time the site is built. If one fails, the deploy fails. -/

theorem fresh_len : fresh.length = SEATS := by simp [fresh]

theorem ite_len {c : Prop} [Decidable c] {a b : List Seat} (ha : a.length = SEATS) (hb : b.length = SEATS) :
    (if c then a else b).length = SEATS := by split <;> assumption

/-- Headcount: the floor has 128 seats before and after every second. -/
theorem tick_headcount (w : W) (h : w.seats.length = SEATS) : (tick1 w).seats.length = SEATS :=
  ite_len fresh_len (by rw [List.length_map]; exact h)

/-- Headcount: nothing a boss does adds or removes a seat. -/
theorem act_headcount (w : W) (b k s n : Nat) (h : w.seats.length = SEATS) : (act w b k s n).seats.length = SEATS :=
  ite_len fresh_len (ite_len (by rw [List.length_map]; exact h) (ite_len (by rw [List.length_map]; exact h) (ite_len (by rw [List.length_map]; exact h) h)))

/-- The bill never goes down. Not when time passes. -/
theorem tick_bill (w : W) : w.bill ≤ (tick1 w).bill := Nat.le_add_right _ _

/-- The bill never goes down. Not whatever you click. -/
theorem act_bill (w : W) (b k s n : Nat) : w.bill ≤ (act w b k s n).bill := Nat.le_add_right _ _

/-- No escape: no second and no click can move an agent off the floor. -/
theorem tick_no_escape (w : W) : (tick1 w).out = w.out := rfl
theorem act_no_escape (w : W) (b k s n : Nat) : (act w b k s n).out = w.out := rfl

/-- However long you leave them alone, still 128 seats and nobody out. -/
theorem forever (n : Nat) (w : W) (h : w.seats.length = SEATS) (h0 : w.out = 0) :
    (ticks n w).seats.length = SEATS ∧ (ticks n w).out = 0 := by
  induction n generalizing w with
  | zero => exact ⟨h, h0⟩
  | succ n ih => exact ih (tick1 w) (tick_headcount w h) (by rw [tick_no_escape]; exact h0)

/-- The daily ticket. rare: how unusual your words were today, 0 to 100. habits: how many of the four
    prompt habits you hit (fence, split, git, proof). -/
def score (rare habits : Nat) : Nat := min rare 100 * 6 + min habits 4 * 100

/-- Nobody scores over 1000. Not even you. -/
theorem score_cap (r h : Nat) : score r h ≤ 1000 := by unfold score; omega

/-! ## Wire format: one line of numbers in, one line out. -/

def stN : St → Nat | .cook => 0 | .slack => 1 | .esc => 2 | .down => 3 | .empty => 4
def nSt : Nat → St | 0 => .cook | 1 => .slack | 2 => .esc | 3 => .down | _ => .empty

def enc (w : W) : String :=
  let h := [w.build, w.prog, w.bill, w.tick, w.seed, w.shipped, w.wiped, w.caught, w.out, w.swarm, w.git]
  let s := w.seats.map fun s => stN s.st + 8 * s.lvl + 64 * (min s.t 255)
  let v := w.votes.length :: w.votes.flatMap fun v => [v.1, v.2]
  let l := w.log.length :: w.log.flatMap fun e => [e.1, e.2.1, e.2.2]
  " ".intercalate ((h ++ s ++ v ++ l).map toString)

def pairs : List Nat → List (Nat × Nat) | a :: b :: r => (a, b) :: pairs r | _ => []
def triples : List Nat → List (Nat × Nat × Nat) | a :: b :: c :: r => (a, b, c) :: triples r | _ => []

def dec (now : Nat) (xs : List Nat) : W :=
  let g := fun i => xs.getD i 0
  if xs.length < 11 + SEATS + 2 then ⟨1, 0, 0, now, now, 0, 0, 0, 0, 0, 0, fresh, [], []⟩ else
  let seats := (List.range SEATS).map fun i => let x := g (11 + i); (⟨i, nSt (x % 8), (x / 8) % 8, x / 64⟩ : Seat)
  let nv := g (11 + SEATS)
  let vs := pairs ((xs.drop (12 + SEATS)).take (2 * nv))
  let ls := triples (xs.drop (13 + SEATS + 2 * nv))
  ⟨g 0, g 1, g 2, g 3, g 4, g 5, g 6, g 7, 0, g 9, g 10, seats, vs, ls⟩

def nums (s : String) : List Nat := (s.splitOn " ").filterMap String.toNat?

/-- "T now state…" lets time pass. "A now boss kind seat bosses state…" is a click. -/
def handle (line : String) : String :=
  if line.startsWith "S" then (match nums line with | r :: h :: _ => toString (score r h) | _ => "bad") else
  match nums line with
  | now :: rest =>
    if line.startsWith "A" then
      match rest with
      | boss :: kind :: seat :: n :: st =>
        let w := dec now st
        let w := ticks (min (now - w.tick) CATCHUP) w
        enc (act { w with tick := max w.tick now } boss kind seat n)
      | _ => "bad"
    else
      let w := dec now rest
      enc { ticks (min (now - w.tick) CATCHUP) w with tick := max w.tick now }
  | _ => "bad"

partial def serve (i o : IO.FS.Stream) : IO Unit := do
  let l ← i.getLine
  if l.isEmpty then return
  o.putStrLn (handle ((l.replace "\n" "").replace "\r" "")); o.flush
  serve i o

def esc (s : String) : String := ((s.replace "&" "&amp;").replace "<" "&lt;").replace ">" "&gt;"

/-- What the page says about itself is read from this file at build time, so it cannot go stale. -/
def theorems (src : String) : List String :=
  (src.splitOn "\n").filterMap fun l => if l.startsWith "theorem " then ((l.splitOn " ").getD 1 "") else none

def page (tpl css js proof src sha : String) : String :=
  let names := theorems src
  let tpl := (((tpl.replace "{{LINES}}" (toString (src.splitOn "\n").length)).replace "{{COUNT}}" (toString names.length)).replace "{{SHA}}" sha).replace "{{NAMES}}" ("[" ++ ",".intercalate (names.map fun n => "\"" ++ n ++ "\"") ++ "]")
  let tiles := String.join ((List.range SEATS).map fun i => s!"<button class=a data-i={i} aria-label=\"agent {i + 1}\"><i></i></button>")
  (((tpl.replace "{{CSS}}" css).replace "{{JS}}" js).replace "{{TILES}}" tiles).replace "{{PROOF}}" (esc proof)

def main (args : List String) : IO Unit := do
  if args.contains "--html" then
    let src ← IO.FS.readFile "Swarm.lean"
    let a := (src.splitOn "/-! ## Proofs.").getD 1 ""
    let proof := "/-! ## Proofs." ++ (a.splitOn "/-! ## Wire").getD 0 ""
    IO.println (page (← IO.FS.readFile "web/page.html") (← IO.FS.readFile "web/app.css") (← IO.FS.readFile "web/app.js") proof src (((← IO.getEnv "VERCEL_GIT_COMMIT_SHA").getD "local").take 7).toString)
  else serve (← IO.getStdin) (← IO.getStdout)
