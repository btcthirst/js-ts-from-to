// ─── Classes ─────────────────────────────────────────────────────────────────
// Run: node 05-classes.js

// ── Basic Class ───────────────────────────────────────────────────────────────

class Animal {
  // Public class field (initialised before constructor body)
  type = "animal";

  // Private field — only accessible inside the class
  #sound;

  constructor(name, sound) {
    this.name = name;
    this.#sound = sound;
  }

  // Public method
  speak() {
    return `${this.name} says ${this.#sound}`;
  }

  // Getter / Setter
  get info() {
    return `[${this.type}] ${this.name}`;
  }

  set info(value) {
    throw new Error("info is read-only");
  }

  // Static method — called on the class, not instances
  static create(name, sound) {
    return new Animal(name, sound);
  }

  // Static field
  static count = 0;
}

const cat = new Animal("Cat", "meow");
console.log(cat.speak());  // "Cat says meow"
console.log(cat.info);     // "[animal] Cat"
// console.log(cat.#sound); // SyntaxError — truly private

const dog = Animal.create("Dog", "woof");
console.log(dog.speak());  // "Dog says woof"

// ── Inheritance ───────────────────────────────────────────────────────────────

class Dog extends Animal {
  // Additional private field
  #breed;

  constructor(name, breed) {
    super(name, "woof"); // must call super() before accessing `this`
    this.#breed = breed;
    this.type = "dog";
  }

  // Override parent method
  speak() {
    return `${super.speak()} (${this.#breed})`;
  }

  fetch(item) {
    return `${this.name} fetches the ${item}!`;
  }
}

const labrador = new Dog("Rex", "Labrador");
console.log(labrador.speak());      // "Rex says woof (Labrador)"
console.log(labrador.fetch("ball")); // "Rex fetches the ball!"
console.log(labrador instanceof Dog);    // true
console.log(labrador instanceof Animal); // true

// ── Mixins (composition over inheritance) ────────────────────────────────────

// JS supports single inheritance; mixins let you compose behaviours
const Serializable = (Base) =>
  class extends Base {
    serialize() {
      return JSON.stringify(this);
    }

    static deserialize(json) {
      return Object.assign(new this(), JSON.parse(json));
    }
  };

const Timestamped = (Base) =>
  class extends Base {
    constructor(...args) {
      super(...args);
      this.createdAt = new Date().toISOString();
    }
  };

class User {
  constructor(name, email) {
    this.name = name;
    this.email = email;
  }
}

class TimestampedSerializableUser extends Serializable(Timestamped(User)) {}

const u = new TimestampedSerializableUser("Alice", "alice@example.com");
console.log(u.serialize());
console.log(u.createdAt);

// ── Abstract-like Pattern ────────────────────────────────────────────────────

// JS has no abstract keyword; enforce at runtime
class Shape {
  area() {
    throw new Error(`${this.constructor.name} must implement area()`);
  }
}

class Circle extends Shape {
  constructor(radius) {
    super();
    this.radius = radius;
  }

  area() {
    return Math.PI * this.radius ** 2;
  }
}

class Rectangle extends Shape {
  constructor(width, height) {
    super();
    this.width = width;
    this.height = height;
  }

  area() {
    return this.width * this.height;
  }
}

const shapes = [new Circle(5), new Rectangle(4, 6)];
shapes.forEach((s) => console.log(`${s.constructor.name}: ${s.area().toFixed(2)}`));
// Circle: 78.54
// Rectangle: 24.00
