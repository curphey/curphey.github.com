(() => {
  'use strict';

  const species = {
    fish: { file: 'butterflyfish.webp', size: [28, 40], speed: [38, 52], beat: 7, depth: .75 },
    turtle: { file: 'sea-turtle.webp', size: [100, 122], speed: [27, 35], beat: 1.8, depth: .8 },
    shark: { file: 'reef-shark.webp', size: [155, 190], speed: [40, 50], beat: 2.5, depth: .65 }
  };
  const randomBetween = (low, high) => low + Math.random() * (high - low);

  class MarineLife {
    constructor() {
      this.sprites = {};
      this.creatures = [];
      this.waiting = randomBetween(18, 28);
      this.time = 0;
      this.firstVisit = true;
      this.visibility = 1;
      // A failed animal asset never interrupts the scene or the other species.
      this.ready = Promise.allSettled(Object.entries(species).map(async ([name, config]) => {
        const image = new Image();
        image.src = `assets/${config.file}`;
        await image.decode();
        const sprite = document.createElement('canvas');
        sprite.width = 320;
        sprite.height = Math.round(320 * image.naturalHeight / image.naturalWidth);
        const context = sprite.getContext('2d');
        if (!context) return;
        context.drawImage(image, 0, 0, sprite.width, sprite.height);
        // A light water-colour cast, confined to the transparent animal's shape.
        context.globalCompositeOperation = 'source-atop';
        context.fillStyle = 'rgba(25, 153, 158, .24)';
        context.fillRect(0, 0, sprite.width, sprite.height);
        this.sprites[name] = sprite;
      }));
    }

    visit(bounds) {
      const available = Object.keys(this.sprites);
      if (!available.length) return;
      const chance = Math.random();
      let name = this.firstVisit ? 'turtle' : chance < .66 ? 'fish' : chance < .9 ? 'turtle' : 'shark';
      if (!this.sprites[name]) name = available[Math.floor(Math.random() * available.length)];
      this.firstVisit = false;
      const config = species[name];
      const direction = Math.random() < .5 ? 1 : -1;
      const count = name === 'fish' ? Math.floor(randomBetween(3, 6)) : 1;
      const lane = randomBetween(730, 790);
      const speed = randomBetween(...config.speed);
      for (let i = 0; i < count; i++) {
        const size = randomBetween(...config.size);
        const buffer = document.createElement('canvas');
        const sprite = this.sprites[name];
        buffer.width = sprite.width + 32;
        buffer.height = sprite.height + 32;
        const bufferContext = buffer.getContext('2d');
        if (!bufferContext) continue;
        this.creatures.push({
          name, sprite, buffer, bufferContext, size, direction, speed,
          // Routes use the visible water, so mobile visitors do not wait for
          // creatures to traverse hundreds of pixels outside their crop.
          x: direction > 0 ? bounds.left - size - i * 30 : bounds.right + size + i * 30,
          y: lane + (i % 2 ? 16 : -12) + i * 3,
          phase: Math.random() * Math.PI * 2,
          age: 0,
          exit: direction > 0 ? bounds.right + size * 2 : bounds.left - size * 2,
          depth: config.depth * randomBetween(.85, 1)
        });
      }
    }

    update(delta, bounds, mood) {
      this.time += delta;
      const visibility = mood === 'storm' ? .18 : mood === 'rain' ? .55 : 1;
      this.visibility += (visibility - this.visibility) * Math.min(delta * 2, 1);
      if (!this.creatures.length) {
        this.waiting -= delta;
        if (this.waiting <= 0) {
          this.visit(bounds);
          // Retry later if images are not decoded yet; avoid a frame-by-frame retry.
          if (!this.creatures.length) this.waiting = 2;
        }
      }
      for (const creature of this.creatures) {
        creature.age += delta;
        creature.x += creature.direction * creature.speed * delta;
      }
      const wasOccupied = this.creatures.length > 0;
      this.creatures = this.creatures.filter(creature => creature.direction > 0
        ? creature.x < creature.exit : creature.x > creature.exit);
      // Gaps begin only after the complete animal or school has left.
      if (wasOccupied && !this.creatures.length) this.waiting = randomBetween(28, 48);
    }

    draw(context) {
      for (const creature of this.creatures) {
        const { sprite, buffer, bufferContext: paint, name, phase, age } = creature;
        const config = species[name];
        const beat = age * config.beat + phase;
        paint.clearRect(0, 0, buffer.width, buffer.height);

        if (name === 'turtle') {
          // A slow flipper stroke: outer rows flex toward the shell while the
          // middle (head and shell) remains nearly stationary.
          const strips = 40;
          for (let i = 0; i < strips; i++) {
            const y = sprite.height * i / strips;
            const h = sprite.height / strips;
            const edge = (i / (strips - 1) - .5) * 2;
            const stroke = Math.sin(beat) * Math.pow(Math.abs(edge), 3) * 7 * Math.sign(edge);
            paint.drawImage(sprite, 0, y, sprite.width, h,
              16, 16 + y + stroke, sprite.width, h + .7);
          }
        } else {
          // Swim wave increases toward the tail, keeping the head steady.
          const strips = 40;
          for (let i = 0; i < strips; i++) {
            const x = sprite.width * i / strips;
            const w = sprite.width / strips;
            const tail = Math.pow(1 - i / strips, 2);
            const sway = Math.sin(beat - i / strips * 3) * tail * (name === 'shark' ? 10 : 8);
            paint.drawImage(sprite, x, 0, w, sprite.height,
              16 + x, 16 + sway, w + .7, sprite.height);
          }
        }

        const w = creature.size;
        const h = w * buffer.height / buffer.width * (name === 'fish' ? .64 : .78);
        const drift = Math.sin(age * .35 + phase) * (name === 'fish' ? 5 : 9);
        const fadeIn = Math.min(1, age / 2);
        context.save();
        context.translate(creature.x, creature.y + drift);
        context.scale(creature.direction, 1);
        context.rotate(Math.sin(age * .27 + phase) * .035);
        context.globalAlpha = creature.depth * this.visibility * fadeIn;
        context.drawImage(buffer, -w / 2, -h / 2, w, h);
        context.restore();
      }
    }

    clear() {
      this.creatures = [];
      this.waiting = randomBetween(18, 28);
    }
  }

  window.MarineLife = MarineLife;
})();
