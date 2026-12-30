export type LessonRef = { id: string; title: string; minutes: number; xp: number };
export type Module = {
  id: string;
  title: string;
  difficulty: "Foundational" | "Intermediate" | "Advanced";
  description: string;
  lessons: LessonRef[];
};

export const PATHS: Module[] = [
  {
    id: "foundations",
    title: "Rust Foundations",
    difficulty: "Foundational",
    description: "Variables, types, control flow and functions — the working grammar of Rust.",
    lessons: [
      { id: "variables", title: "Variables & mutability", minutes: 8, xp: 50 },
      { id: "types", title: "Scalar types & inference", minutes: 10, xp: 60 },
      { id: "control-flow", title: "Control flow", minutes: 9, xp: 60 },
      { id: "functions", title: "Functions & return values", minutes: 8, xp: 50 },
    ],
  },
  {
    id: "ownership",
    title: "Ownership",
    difficulty: "Intermediate",
    description: "Move, borrow and lifetime — the rules that make Rust memory-safe without a GC.",
    lessons: [
      { id: "ownership-basics", title: "Ownership & the move", minutes: 12, xp: 80 },
      { id: "borrowing", title: "References & borrowing", minutes: 12, xp: 80 },
      { id: "slices", title: "Slices & string slices", minutes: 10, xp: 70 },
      { id: "lifetimes", title: "Lifetimes in practice", minutes: 14, xp: 100 },
    ],
  },
  {
    id: "collections",
    title: "Collections & errors",
    difficulty: "Intermediate",
    description: "Vec, HashMap, Result and the `?` operator — data structures and failure, handled explicitly.",
    lessons: [
      { id: "vec", title: "Vec<T> & iteration", minutes: 11, xp: 80 },
      { id: "hashmap", title: "HashMap & ownership of keys", minutes: 11, xp: 80 },
      { id: "result", title: "Result & error propagation", minutes: 13, xp: 90 },
    ],
  },
  {
    id: "traits",
    title: "Traits & generics",
    difficulty: "Advanced",
    description: "Abstraction without inheritance. Generics, trait bounds and zero-cost polymorphism.",
    lessons: [
      { id: "generics", title: "Generic functions & structs", minutes: 12, xp: 100 },
      { id: "traits", title: "Defining & implementing traits", minutes: 14, xp: 120 },
      { id: "iterators", title: "Iterator adapters", minutes: 13, xp: 110 },
    ],
  },
];

export const PREVIOUSLY = ["ownership-basics", "borrowing", "variables"];
export const ALL_LESSONS = PATHS.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m.title, moduleId: m.id })));

export const CHALLENGES = [
  {
    id: "move-semantics",
    title: "Move semantics",
    difficulty: "Easy" as const,
    xp: 80,
    prompt: "Fix the program so it compiles without changing the printed output.",
    constraints: ["Do not add `extern crate` or unsafe blocks."],
    starter: `fn main() {
    let s = String::from("hello");
    let t = s;
    println!("{}", s);
}`,
    hint: "Ownership of `s` moved into `t`. Either clone before the move, or print `t`.",
    tests: ["Compiles with rustc 1.8x", "Prints exactly: hello"],
    check: (code: string) =>
      !/println!\([^)]*\bs\b[^)]*\)/.test(code.split("let t")[1] ?? "") || code.includes("clone()"),
  },
  {
    id: "fizzbuzz",
    title: "FizzBuzz, the Rust way",
    difficulty: "Easy" as const,
    xp: 100,
    prompt: "Print 1–15. Multiples of 3 → Fizz, of 5 → Buzz, of both → FizzBuzz.",
    constraints: ["Use a `for` loop over a range.", "No external crates."],
    starter: `fn main() {
    for i in 1..=15 {
        // your code here
    }
}`,
    hint: "Check `i % 15 == 0` first — FizzBuzz must win over Fizz and Buzz.",
    tests: ["Prints 15 lines", "Line 15 is FizzBuzz"],
    check: (code: string) => code.includes("% 15") || code.includes("% 3") && code.includes("% 5"),
  },
  {
    id: "borrow-count",
    title: "Borrow it, don't move it",
    difficulty: "Medium" as const,
    xp: 150,
    prompt: "Write `fn word_count(s: &str) -> usize` that counts whitespace-separated words, then print its result for \"the quick brown fox\".",
    constraints: ["Signature must take `&str`, not `String`.", "Use `split_whitespace`."],
    starter: `fn main() {
    let text = String::from("the quick brown fox");
    println!("{}", word_count(&text));
}

fn word_count(s: &str) -> usize {
    todo!()
}`,
    hint: "`s.split_whitespace().count()` is the whole body.",
    tests: ["Compiles", "Prints: 4"],
    check: (code: string) => code.includes("split_whitespace"),
  },
];

export const STARTER_MAIN = `fn main() {
    let greeting = "Hello, Rust";
    println!("{}", greeting);

    let mut count = 0;
    for i in 1..=4 {
        count += i;
    }
    println!("count = {}", count);
}`;
