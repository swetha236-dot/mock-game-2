import { clamp, easeOutQuad } from "./easings";

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  alpha: number;
  color: number;
  age: number;
  life: number;
  gravity: number;
}

export interface BurstOptions {
  x: number;
  y: number;
  color: number;
  count?: number;
  minSpeed?: number;
  maxSpeed?: number;
  minLife?: number;
  maxLife?: number;
  radius?: number;
  gravity?: number;
}

export interface ParticleSystemOptions {
  maxParticles?: number;
}

export class ParticleSystem {
  private readonly maxParticles: number;
  private particles: Particle[] = [];

  constructor(options: ParticleSystemOptions = {}) {
    this.maxParticles = options.maxParticles ?? 180;
  }

  get activeParticles(): readonly Particle[] {
    return this.particles;
  }

  get count(): number {
    return this.particles.length;
  }

  spawn(particle: Omit<Particle, "age" | "alpha">): void {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }

    this.particles.push({
      ...particle,
      age: 0,
      alpha: particle.baseAlpha,
    });
  }

  emitBurst(options: BurstOptions): void {
    const count = options.count ?? 14;
    const minSpeed = options.minSpeed ?? 42;
    const maxSpeed = options.maxSpeed ?? 168;
    const minLife = options.minLife ?? 0.45;
    const maxLife = options.maxLife ?? 0.9;
    const radius = options.radius ?? 3;
    const gravity = options.gravity ?? 90;

    for (let i = 0; i < count; i += 1) {
      const ratio = count > 1 ? i / count : 0;
      const angle = ratio * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
      const life = minLife + Math.random() * (maxLife - minLife);

      this.spawn({
        x: options.x,
        y: options.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        radius: radius * (0.7 + Math.random() * 0.6),
        baseAlpha: 0.95,
        color: options.color,
        life,
        gravity,
      });
    }
  }

  update(dt: number): void {
    if (dt <= 0) {
      return;
    }

    const alive: Particle[] = [];
    for (const p of this.particles) {
      p.age += dt;
      if (p.age >= p.life) {
        continue;
      }

      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const progress = clamp(p.age / p.life, 0, 1);
      p.alpha = p.baseAlpha * (1 - easeOutQuad(progress));
      alive.push(p);
    }

    this.particles = alive;
  }

  clear(): void {
    this.particles = [];
  }
}
