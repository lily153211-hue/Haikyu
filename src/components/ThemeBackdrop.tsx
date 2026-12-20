import { useEffect, useRef } from 'react';
import type { DecorationLevel, ThemeId } from '../types';

interface ThemeBackdropProps {
  theme: ThemeId;
  decorationLevel: DecorationLevel;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  angle: number;
  spin: number;
  opacity: number;
  phase: number;
  color: string;
  kind: number;
}

export function ThemeBackdrop({ theme, decorationLevel }: ThemeBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || decorationLevel === 'off') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const density = decorationLevel === 'rich' ? 1 : 0.42;

    const countMap: Record<ThemeId, number> = {
      snow: 95,
      autumn: 42,
      sakura: 48,
      forest: 65,
      midnight: 110,
      ocean: 45,
      lantern: 26,
    };

    const count = Math.max(8, Math.round(countMap[theme] * density));

    const makeParticle = (randomY = true): Particle => {
      const x = Math.random() * width;
      const y = randomY ? Math.random() * height : theme === 'ocean' || theme === 'lantern' ? height + 40 : -30;
      const phase = Math.random() * Math.PI * 2;

      switch (theme) {
        case 'snow':
          return {
            x,
            y,
            size: 1.8 + Math.random() * 5.2,
            speedY: 0.45 + Math.random() * 1.15,
            speedX: -0.35 + Math.random() * 0.7,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.025,
            opacity: 0.45 + Math.random() * 0.5,
            phase,
            color: Math.random() > 0.28 ? '#ffffff' : '#bae6fd',
            kind: Math.random() > 0.76 ? 1 : 0, // 1 = detailed snowflake crystal
          };
        case 'autumn': {
          const palette = ['#b84a1e', '#d97706', '#c2410c', '#eab308', '#9a3412'];
          return {
            x,
            y,
            size: 7 + Math.random() * 10,
            speedY: 0.65 + Math.random() * 1.0,
            speedX: 0.35 + Math.random() * 0.75,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.035,
            opacity: 0.62 + Math.random() * 0.32,
            phase,
            color: palette[Math.floor(Math.random() * palette.length)],
            kind: Math.random() > 0.45 ? 1 : 0,
          };
        }
        case 'sakura': {
          const palette = ['#f9a8d4', '#fbcfe8', '#f472b6', '#fda4af', '#ffe4e6'];
          return {
            x,
            y,
            size: 5 + Math.random() * 7.5,
            speedY: 0.5 + Math.random() * 0.85,
            speedX: 0.45 + Math.random() * 0.8,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.03,
            opacity: 0.65 + Math.random() * 0.3,
            phase,
            color: palette[Math.floor(Math.random() * palette.length)],
            kind: 0,
          };
        }
        case 'forest':
          return {
            x,
            y,
            size: Math.random() > 0.82 ? 3 + Math.random() * 3.5 : 10 + Math.random() * 16,
            speedY: Math.random() > 0.82 ? 0.15 + Math.random() * 0.35 : 4.2 + Math.random() * 3.4,
            speedX: -0.9,
            angle: 0,
            spin: 0,
            opacity: 0.18 + Math.random() * 0.35,
            phase,
            color: Math.random() > 0.82 ? '#34d399' : '#0f766e',
            kind: Math.random() > 0.82 ? 1 : 0, // 1 = dew orb, 0 = rain streak
          };
        case 'midnight':
          return {
            x,
            y: randomY ? Math.random() * height : Math.random() * height * 0.85,
            size: 0.9 + Math.random() * 2.6,
            speedY: 0,
            speedX: 0,
            angle: 0,
            spin: 0.015 + Math.random() * 0.03,
            opacity: 0.3 + Math.random() * 0.7,
            phase,
            color: Math.random() > 0.65 ? '#fde68a' : '#dbeafe',
            kind: Math.random() > 0.86 ? 1 : 0,
          };
        case 'ocean':
          return {
            x,
            y,
            size: 3 + Math.random() * 10,
            speedY: -(0.3 + Math.random() * 0.75),
            speedX: 0,
            angle: 0,
            spin: 0,
            opacity: 0.22 + Math.random() * 0.38,
            phase,
            color: Math.random() > 0.4 ? '#ffffff' : '#67e8f9',
            kind: 0,
          };
        case 'lantern':
          return {
            x,
            y,
            size: Math.random() > 0.35 ? 10 + Math.random() * 13 : 2 + Math.random() * 3,
            speedY: -(0.28 + Math.random() * 0.55),
            speedX: (Math.random() - 0.5) * 0.2,
            angle: 0,
            spin: 0,
            opacity: 0.55 + Math.random() * 0.4,
            phase,
            color: Math.random() > 0.45 ? '#fbbf24' : '#fb923c',
            kind: Math.random() > 0.35 ? 1 : 0, // 1 = sky lantern, 0 = ember
          };
      }
    };

    const particles: Particle[] = Array.from({ length: count }, () => makeParticle(true));
    let shootingStar: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    let frame = 0;

    const drawSnowflakeCrystal = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = p.opacity;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -p.size);
        ctx.moveTo(0, -p.size * 0.58);
        ctx.lineTo(-p.size * 0.26, -p.size * 0.8);
        ctx.moveTo(0, -p.size * 0.58);
        ctx.lineTo(p.size * 0.26, -p.size * 0.8);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    };

    const drawAutumnLeaf = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.kind === 1) {
        // Stylized maple leaf
        const s = p.size;
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.25, -s * 0.35);
        ctx.lineTo(s * 0.9, -s * 0.45);
        ctx.lineTo(s * 0.48, s * 0.1);
        ctx.lineTo(s * 0.72, s * 0.55);
        ctx.lineTo(0, s * 0.3);
        ctx.lineTo(-s * 0.72, s * 0.55);
        ctx.lineTo(-s * 0.48, s * 0.1);
        ctx.lineTo(-s * 0.9, -s * 0.45);
        ctx.lineTo(-s * 0.25, -s * 0.35);
      } else {
        // Oval leaf
        ctx.ellipse(0, 0, p.size * 0.5, p.size * 0.95, 0, 0, Math.PI * 2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -p.size * 0.65);
      ctx.lineTo(0, p.size * 0.65);
      ctx.stroke();
      ctx.restore();
    };

    const drawSakuraPetal = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      const s = p.size;
      ctx.moveTo(0, s * 0.8);
      ctx.bezierCurveTo(-s, s * 0.2, -s * 0.9, -s * 0.9, -s * 0.18, -s * 0.75);
      ctx.lineTo(0, -s * 0.45);
      ctx.lineTo(s * 0.18, -s * 0.75);
      ctx.bezierCurveTo(s * 0.9, -s * 0.9, s, s * 0.2, 0, s * 0.8);
      ctx.fill();
      ctx.restore();
    };

    const drawLantern = (p: Particle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = p.opacity;
      const w = p.size;
      const h = p.size * 1.28;
      const grad = ctx.createRadialGradient(0, h * 0.1, 1, 0, h * 0.1, w * 1.4);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
      grad.addColorStop(0.5, 'rgba(251, 146, 60, 0.42)');
      grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, w * 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(-w * 0.46, -h * 0.45);
      ctx.quadraticCurveTo(0, -h * 0.62, w * 0.46, -h * 0.45);
      ctx.lineTo(w * 0.34, h * 0.46);
      ctx.quadraticCurveTo(0, h * 0.56, -w * 0.34, h * 0.46);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(0, h * 0.18, w * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (theme === 'snow') {
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(frame * 0.015 + p.phase) * 0.45;
          p.angle += p.spin;
          if (p.kind === 1) {
            drawSnowflakeCrystal(p);
          } else {
            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          if (p.y > height + 20 || p.x < -25 || p.x > width + 25) {
            particles[i] = makeParticle(false);
          }
        } else if (theme === 'autumn') {
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(frame * 0.02 + p.phase) * 0.9;
          p.angle += p.spin;
          drawAutumnLeaf(p);
          if (p.y > height + 30 || p.x > width + 30) {
            particles[i] = makeParticle(false);
            particles[i].x = Math.random() * width * 0.9;
          }
        } else if (theme === 'sakura') {
          p.y += p.speedY;
          p.x += p.speedX + Math.cos(frame * 0.018 + p.phase) * 0.6;
          p.angle += p.spin;
          drawSakuraPetal(p);
          if (p.y > height + 25 || p.x > width + 25) {
            particles[i] = makeParticle(false);
            particles[i].x = Math.random() * width * 0.9;
          }
        } else if (theme === 'forest') {
          if (p.kind === 1) {
            p.y += p.speedY;
            p.x += Math.sin(frame * 0.01 + p.phase) * 0.25;
            ctx.save();
            ctx.globalAlpha = p.opacity * (0.65 + 0.35 * Math.sin(frame * 0.03 + p.phase));
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            if (p.y > height + 20) particles[i] = makeParticle(false);
          } else {
            p.y += p.speedY;
            p.x += p.speedX;
            ctx.save();
            ctx.globalAlpha = p.opacity;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 4, p.y + p.size);
            ctx.stroke();
            ctx.restore();
            if (p.y > height + 30 || p.x < -20) {
              particles[i] = makeParticle(false);
              particles[i].x = Math.random() * (width + 120);
            }
          }
        } else if (theme === 'midnight') {
          const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(frame * p.spin + p.phase));
          ctx.save();
          ctx.globalAlpha = p.opacity * twinkle;
          ctx.fillStyle = p.color;
          if (p.kind === 1) {
            const s = p.size * 2.2;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y - s);
            ctx.lineTo(p.x + s * 0.24, p.y - s * 0.24);
            ctx.lineTo(p.x + s, p.y);
            ctx.lineTo(p.x + s * 0.24, p.y + s * 0.24);
            ctx.lineTo(p.x, p.y + s);
            ctx.lineTo(p.x - s * 0.24, p.y + s * 0.24);
            ctx.lineTo(p.x - s, p.y);
            ctx.lineTo(p.x - s * 0.24, p.y - s * 0.24);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (theme === 'ocean') {
          p.y += p.speedY;
          p.x += Math.sin(frame * 0.02 + p.phase) * 0.45;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.beginPath();
          ctx.arc(p.x - p.size * 0.3, p.y - p.size * 0.3, p.size * 0.24, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          if (p.y < -30) particles[i] = makeParticle(false);
        } else if (theme === 'lantern') {
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(frame * 0.014 + p.phase) * 0.3;
          if (p.kind === 1) {
            drawLantern(p);
          } else {
            ctx.save();
            ctx.globalAlpha = p.opacity * (0.5 + 0.5 * Math.sin(frame * 0.05 + p.phase));
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          if (p.y < -50) particles[i] = makeParticle(false);
        }
      }

      // Occasional shooting star for midnight theme
      if (theme === 'midnight' && decorationLevel === 'rich') {
        if (!shootingStar && frame % 260 === 90) {
          shootingStar = {
            x: Math.random() * width * 0.7,
            y: Math.random() * height * 0.3,
            vx: 8,
            vy: 3.6,
            life: 1,
          };
        }
        if (shootingStar) {
          ctx.save();
          const grad = ctx.createLinearGradient(
            shootingStar.x,
            shootingStar.y,
            shootingStar.x - 95,
            shootingStar.y - 42
          );
          grad.addColorStop(0, `rgba(254, 240, 138, ${shootingStar.life})`);
          grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - 95, shootingStar.y - 42);
          ctx.stroke();
          ctx.restore();
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life -= 0.024;
          if (shootingStar.life <= 0) shootingStar = null;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [theme, decorationLevel]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Ambient theme glow */}
      {theme === 'snow' && (
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 12% 10%, rgba(186,230,253,0.7), transparent 36%), radial-gradient(circle at 88% 8%, rgba(224,242,254,0.8), transparent 32%)',
          }}
        />
      )}
      {theme === 'autumn' && (
        <div
          className="absolute inset-0 opacity-55"
          style={{
            background:
              'radial-gradient(circle at 10% 6%, rgba(251,191,36,0.28), transparent 38%), radial-gradient(circle at 90% 85%, rgba(234,88,12,0.16), transparent 40%)',
          }}
        />
      )}
      {theme === 'sakura' && (
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background:
              'radial-gradient(circle at 88% 8%, rgba(244,114,182,0.22), transparent 38%), radial-gradient(circle at 8% 86%, rgba(251,207,232,0.45), transparent 40%)',
          }}
        />
      )}
      {theme === 'midnight' && (
        <div
          className="absolute inset-0 opacity-70"
          style={{
            background:
              'radial-gradient(ellipse at 25% 12%, rgba(56,189,248,0.18), transparent 45%), radial-gradient(ellipse at 80% 18%, rgba(167,243,208,0.14), transparent 42%)',
          }}
        />
      )}
      {theme === 'lantern' && (
        <div
          className="absolute inset-0 opacity-75"
          style={{
            background:
              'radial-gradient(circle at 50% 95%, rgba(245,158,11,0.25), transparent 46%), radial-gradient(circle at 15% 12%, rgba(217,70,239,0.14), transparent 36%)',
          }}
        />
      )}

      {/* Rich SVG Corner & Garland Decorations */}
      {decorationLevel === 'rich' && theme === 'snow' && (
        <>
          {/* Fairy lights garland along top edge */}
          <svg
            className="absolute top-0 left-0 w-full h-24 opacity-90"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
          >
            <path
              d="M0,12 Q180,62 360,16 T720,20 T1080,16 T1440,22"
              fill="none"
              stroke="rgba(56,114,168,0.35)"
              strokeWidth="2"
            />
            {[90, 180, 270, 450, 540, 630, 810, 900, 990, 1170, 1260, 1350].map((cx, idx) => (
              <g key={cx} className="anim-twinkle" style={{ animationDelay: `${idx * 0.28}s` }}>
                <circle
                  cx={cx}
                  cy={idx % 3 === 1 ? 42 : 30}
                  r="10"
                  fill={idx % 2 === 0 ? 'rgba(251,191,36,0.26)' : 'rgba(186,230,253,0.45)'}
                />
                <circle
                  cx={cx}
                  cy={idx % 3 === 1 ? 42 : 30}
                  r="3.8"
                  fill={idx % 2 === 0 ? '#fde68a' : '#e0f2fe'}
                />
              </g>
            ))}
          </svg>
          {/* Decorative pine & snowflake corner */}
          <svg className="hidden md:block absolute top-14 left-0 w-52 h-52 opacity-55" viewBox="0 0 220 220">
            <path
              d="M-10,10 Q70,20 130,90 M20,0 Q60,55 95,120 M0,45 Q55,70 110,115"
              stroke="#3b82a6"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="95" cy="120" r="14" fill="none" stroke="#93c5fd" strokeWidth="1.5" />
            <circle cx="130" cy="90" r="8" fill="#ffffff" opacity="0.85" />
            <circle cx="52" cy="62" r="6" fill="#ffffff" opacity="0.9" />
            <circle cx="38" cy="28" r="7" fill="#e0f2fe" />
          </svg>
          <svg className="hidden md:block absolute bottom-0 right-0 w-80 h-60 opacity-90" viewBox="0 0 320 240">
            {/* Soft snowdrifts */}
            <path d="M0,240 Q80,185 170,210 T320,175 L320,240 Z" fill="#ffffff" opacity="0.92" />
            <path d="M40,240 Q130,198 220,218 T320,196 L320,240 Z" fill="#e0f2fe" opacity="0.9" />
            {/* Decorated Christmas Tree */}
            <rect x="229" y="182" width="16" height="24" rx="2" fill="#7c2d12" />
            <polygon points="237,56 184,132 290,132" fill="#15803d" />
            <polygon points="237,88 172,162 302,162" fill="#166534" />
            <polygon points="237,122 162,190 312,190" fill="#14532d" />
            {/* Snow trim on tree */}
            <path d="M184,132 Q210,122 237,132 T290,132" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.82" />
            <path d="M172,162 Q205,150 237,162 T302,162" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.78" />
            {/* Glowing tree star */}
            <polygon points="237,40 242,52 254,53 245,61 248,73 237,66 226,73 229,61 220,53 232,52" fill="#fbbf24" className="anim-twinkle" />
            {/* Red & gold ornaments */}
            <circle cx="222" cy="112" r="5" fill="#dc2626" />
            <circle cx="252" cy="122" r="4.5" fill="#fbbf24" />
            <circle cx="206" cy="148" r="5.5" fill="#fbbf24" />
            <circle cx="242" cy="146" r="5" fill="#dc2626" />
            <circle cx="268" cy="154" r="4.5" fill="#38bdf8" />
            <circle cx="195" cy="176" r="5.5" fill="#dc2626" />
            <circle cx="232" cy="174" r="5" fill="#fbbf24" />
            <circle cx="272" cy="178" r="5.5" fill="#dc2626" />
            {/* Wrapped Red & Gold Gift Boxes */}
            <g>
              <rect x="148" y="186" width="38" height="32" rx="3" fill="#dc2626" />
              <rect x="164" y="186" width="6" height="32" fill="#fbbf24" />
              <rect x="148" y="199" width="38" height="6" fill="#fbbf24" />
              <path d="M167,186 C158,176 154,182 167,186 C180,176 176,182 167,186" fill="#fbbf24" />
            </g>
            <g>
              <rect x="262" y="192" width="32" height="28" rx="3" fill="#1d6fa5" />
              <rect x="275" y="192" width="6" height="28" fill="#ffffff" />
              <rect x="262" y="203" width="32" height="6" fill="#ffffff" />
            </g>
          </svg>
        </>
      )}

      {decorationLevel === 'rich' && theme === 'autumn' && (
        <>
          <svg className="hidden md:block absolute top-14 right-0 w-60 h-60 opacity-50 anim-sway" viewBox="0 0 240 240">
            <path
              d="M245,20 Q160,55 95,135 M195,10 Q145,55 125,95 M160,55 Q190,105 175,145"
              stroke="#8c421e"
              strokeWidth="3.2"
              fill="none"
              strokeLinecap="round"
            />
            <ellipse cx="122" cy="96" rx="15" ry="9" transform="rotate(-35 122 96)" fill="#d97706" />
            <ellipse cx="95" cy="136" rx="17" ry="10" transform="rotate(20 95 136)" fill="#b84a1e" />
            <ellipse cx="174" cy="146" rx="14" ry="8" transform="rotate(-55 174 146)" fill="#ea580c" />
            <ellipse cx="152" cy="70" rx="12" ry="7" transform="rotate(40 152 70)" fill="#f59e0b" />
          </svg>
          <svg className="hidden md:block absolute bottom-0 right-0 w-72 h-44 opacity-65" viewBox="0 0 280 170">
            <path d="M0,170 Q65,112 145,136 T280,122 L280,170 Z" fill="#d97706" opacity="0.45" />
            <path d="M40,170 Q120,124 210,148 T280,142 L280,170 Z" fill="#b84a1e" opacity="0.48" />
            {/* Cozy Autumn Lantern */}
            <rect x="208" y="96" width="32" height="44" rx="8" fill="#fef3c7" stroke="#9a3412" strokeWidth="3" />
            <circle cx="224" cy="118" r="9" fill="#f59e0b" className="anim-twinkle" />
            <path d="M202,96 L246,96 L236,84 L212,84 Z" fill="#7c2d12" />
            <rect x="204" y="138" width="40" height="7" rx="3" fill="#7c2d12" />
          </svg>
        </>
      )}

      {decorationLevel === 'rich' && theme === 'sakura' && (
        <>
          <svg className="hidden md:block absolute top-14 left-0 w-64 h-56 opacity-65 anim-sway" viewBox="0 0 260 220">
            <path
              d="M-5,25 Q85,48 168,108 M75,42 Q115,18 148,25 M112,68 Q138,105 124,132"
              stroke="#7c3f4e"
              strokeWidth="3.5"
              fill="none"
              strokeLinecap="round"
            />
            {[
              [148, 25, 11],
              [168, 108, 13],
              [124, 132, 10],
              [95, 58, 9],
              [55, 38, 11],
              [136, 78, 8],
            ].map(([cx, cy, r], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r={r} fill="#f9a8d4" opacity="0.9" />
                <circle cx={cx} cy={cy} r={r * 0.35} fill="#be185d" opacity="0.55" />
              </g>
            ))}
          </svg>
          <svg className="hidden md:block absolute bottom-0 right-0 w-72 h-48 opacity-65" viewBox="0 0 280 180">
            <path d="M0,180 Q90,126 185,152 T280,128 L280,180 Z" fill="#fbcfe8" opacity="0.7" />
            {/* Japanese stone lantern silhouette */}
            <rect x="206" y="128" width="28" height="32" rx="3" fill="#be185d" opacity="0.22" />
            <rect x="210" y="102" width="20" height="24" rx="4" fill="#fef08a" stroke="#9d174d" strokeWidth="1.5" opacity="0.7" />
            <polygon points="196,104 220,86 244,104" fill="#9d174d" opacity="0.45" />
            <circle cx="256" cy="112" r="22" fill="#f9a8d4" opacity="0.55" />
            <circle cx="182" cy="134" r="18" fill="#fbcfe8" opacity="0.6" />
          </svg>
        </>
      )}

      {decorationLevel === 'rich' && theme === 'forest' && (
        <>
          <svg className="hidden md:block absolute bottom-0 left-0 w-64 h-64 opacity-35" viewBox="0 0 260 260">
            <path d="M-10,270 Q35,160 110,95" stroke="#1f7a53" strokeWidth="4" fill="none" />
            <ellipse cx="42" cy="180" rx="28" ry="12" transform="rotate(-40 42 180)" fill="#1f7a53" />
            <ellipse cx="75" cy="145" rx="26" ry="11" transform="rotate(-50 75 145)" fill="#059669" />
            <ellipse cx="52" cy="215" rx="30" ry="12" transform="rotate(15 52 215)" fill="#1f7a53" />
            <ellipse cx="88" cy="182" rx="28" ry="11" transform="rotate(10 88 182)" fill="#10b981" />
          </svg>
          <svg className="hidden md:block absolute bottom-0 right-0 w-64 h-56 opacity-40" viewBox="0 0 260 220">
            <path d="M270,220 Q210,130 140,80" stroke="#166534" strokeWidth="4" fill="none" />
            <ellipse cx="212" cy="146" rx="28" ry="12" transform="rotate(35 212 146)" fill="#15803d" />
            <ellipse cx="176" cy="116" rx="24" ry="10" transform="rotate(42 176 116)" fill="#10b981" />
            <circle cx="152" cy="86" r="4" fill="#fde047" className="anim-twinkle" />
            <circle cx="188" cy="96" r="3" fill="#bef264" className="anim-twinkle" />
          </svg>
        </>
      )}

      {decorationLevel === 'rich' && theme === 'midnight' && (
        <>
          <svg className="hidden md:block absolute top-20 right-12 w-40 h-40 opacity-85" viewBox="0 0 160 160">
            <defs>
              <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(253,230,138,0.45)" />
                <stop offset="100%" stopColor="rgba(253,230,138,0)" />
              </radialGradient>
            </defs>
            <circle cx="80" cy="80" r="68" fill="url(#moonGlow)" />
            <path d="M92,38 A40,40 0 1,0 120,104 A32,32 0 1,1 92,38 Z" fill="#fef3c7" />
            <polyline points="16,42 42,26 60,46" fill="none" stroke="rgba(147,197,253,0.45)" strokeWidth="1" />
            <circle cx="16" cy="42" r="2.2" fill="#dbeafe" />
            <circle cx="42" cy="26" r="2.5" fill="#fde68a" />
            <circle cx="60" cy="46" r="1.8" fill="#dbeafe" />
          </svg>
          <svg className="absolute bottom-0 inset-x-0 w-full h-36 opacity-50" viewBox="0 0 1440 140" preserveAspectRatio="none">
            <path d="M0,140 L0,96 Q180,32 360,84 T720,64 T1080,92 T1440,56 L1440,140 Z" fill="#0f172a" />
            <path d="M0,140 L0,112 Q240,68 480,104 T960,88 T1440,102 L1440,140 Z" fill="#1e293b" />
          </svg>
        </>
      )}

      {decorationLevel === 'rich' && theme === 'ocean' && (
        <svg
          className="absolute bottom-0 left-0 w-[108%] h-32 opacity-55 anim-wave"
          viewBox="0 0 1440 130"
          preserveAspectRatio="none"
        >
          <path
            d="M0,62 C240,18 480,106 720,62 C960,18 1200,106 1440,62 L1440,130 L0,130 Z"
            fill="#22d3ee"
            opacity="0.34"
          />
          <path
            d="M0,88 C320,46 640,122 960,78 C1180,50 1320,96 1440,86 L1440,130 L0,130 Z"
            fill="#0d7a8a"
            opacity="0.28"
          />
        </svg>
      )}

      {decorationLevel === 'rich' && theme === 'lantern' && (
        <>
          <svg
            className="absolute top-0 left-0 w-full h-24 opacity-85"
            viewBox="0 0 1440 96"
            preserveAspectRatio="none"
          >
            <path
              d="M0,10 Q240,56 480,14 T960,14 T1440,12"
              fill="none"
              stroke="rgba(251,191,36,0.48)"
              strokeWidth="1.8"
            />
            {[120, 240, 360, 600, 720, 840, 1080, 1200, 1320].map((cx, idx) => (
              <g key={cx} className="anim-twinkle" style={{ animationDelay: `${idx * 0.3}s` }}>
                <rect
                  x={cx - 8}
                  y={idx % 3 === 1 ? 33 : 22}
                  width="16"
                  height="21"
                  rx="5"
                  fill={idx % 2 === 0 ? '#f59e0b' : '#fb923c'}
                  opacity="0.9"
                />
                <circle cx={cx} cy={(idx % 3 === 1 ? 33 : 22) + 13} r="3.2" fill="#fef3c7" />
              </g>
            ))}
          </svg>
          <svg className="hidden md:block absolute bottom-0 right-0 w-72 h-44 opacity-60" viewBox="0 0 280 160">
            <path d="M0,160 Q90,118 180,142 T280,118 L280,160 Z" fill="#451a03" opacity="0.55" />
            <circle cx="170" cy="134" r="6" fill="#fef08a" className="anim-twinkle" />
            <circle cx="225" cy="128" r="8" fill="#fb923c" className="anim-twinkle" />
            <ellipse cx="225" cy="144" rx="18" ry="3" fill="#fbbf24" opacity="0.45" />
          </svg>
        </>
      )}

      {/* Animated particles canvas */}
      {decorationLevel !== 'off' && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      )}
    </div>
  );
}
