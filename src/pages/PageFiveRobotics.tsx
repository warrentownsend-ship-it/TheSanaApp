import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import roboticsCleanBg from '../assets/images/robotics_clean_bg_1798655775837.jpg';
import type { ScrapbookPageProps } from '../types/scrapbook';
import { playRobotBeep, playSoftChime } from '../utils/playfulChime';

type RobotAction = 'idle' | 'drive' | 'spin' | 'lights' | 'dance' | 'repair';
type BotId = 'wheelie' | 'rover' | 'hexa' | 'repair' | 'all';

const CODE_SNIPPETS: Record<RobotAction, string[]> = {
  idle: ['// Tap a robot!', 'bots.ready();', 'status: "Idle"'],
  drive: ['bots.drive(FWD);', 'wheels.spin(90);', 'status: "Roll!"'],
  spin: ['bots.rotate(360);', 'servo.sweep();', 'status: "Spin!"'],
  lights: ['leds.glow(BRIGHT);', 'beacon.pulse();', 'status: "Glow!"'],
  dance: ['bots.dance();', 'tone("C5-E5-G5");', 'status: "Party!"'],
  repair: ['fix.solder(pin3);', 'wires.check();', 'status: "Fixing!"'],
};

/* Animated Robot 1: Olive-Green & Steel Wheelie Bot */
function WheelieBot({
  action,
  triggerKey,
  reducedMotion,
}: {
  action: RobotAction;
  triggerKey: number;
  reducedMotion: boolean;
}) {
  const isLit = action === 'lights';
  const isDriving = action === 'drive';
  const isSpinning = action === 'spin';
  const isDancing = action === 'dance';

  return (
    <motion.svg
      key={`${action}-${isDriving || isSpinning || isDancing ? triggerKey : 0}`}
      viewBox="0 0 116 112"
      fill="none"
      className="h-auto w-full select-none drop-shadow-[0_10px_10px_rgba(32,20,10,0.34)]"
      aria-hidden="true"
      animate={
        reducedMotion
          ? undefined
          : isDriving
            ? { x: [0, 30, 30, -14, 0], rotate: [0, 2, 0, -2, 0] }
            : isSpinning
              ? { rotate: [0, 360], y: [0, -14, 0] }
              : isDancing
                ? { y: [0, -16, 0, -10, 0], rotate: [0, -8, 8, -5, 0] }
                : { y: [0, -1.5, 0] }
      }
      transition={
        isDriving
          ? { duration: 1.45, ease: 'easeInOut' }
          : isSpinning
            ? { duration: 0.72, ease: 'easeInOut' }
            : isDancing
              ? { duration: 0.9, ease: 'easeInOut' }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
      }
    >
      {/* Ground contact shadow */}
      <ellipse cx="58" cy="103" rx="40" ry="7" fill="#3D2612" opacity="0.28" />

      {/* Antenna */}
      <motion.g
        style={{ originX: '58px', originY: '26px' }}
        animate={isDancing || isDriving ? { rotate: [-10, 10, -8, 8, 0] } : undefined}
        transition={{ duration: 0.6 }}
      >
        <line x1="58" y1="26" x2="58" y2="10" stroke="#4B5563" strokeWidth="3" strokeLinecap="round" />
        <circle
          cx="58"
          cy="8"
          r={isLit ? 7 : 5}
          fill={isLit ? '#6DF7FF' : '#F49D37'}
          stroke="#263238"
          strokeWidth="2"
        />
        {isLit && (
          <circle cx="58" cy="8" r="13" fill="#6DF7FF" opacity="0.38" />
        )}
      </motion.g>

      {/* Head */}
      <rect x="34" y="24" width="48" height="34" rx="10" fill="#DDE6EC" stroke="#2D3748" strokeWidth="2.8" />
      <rect x="41" y="31" width="34" height="20" rx="5" fill="#1D2C3A" />
      {/* LED Eyes */}
      <circle cx="51" cy="41" r="4.5" fill={isLit ? '#7CFBFF' : '#58D8FF'} />
      <circle cx="65" cy="41" r="4.5" fill={isLit ? '#7CFBFF' : '#58D8FF'} />
      <circle cx="49.5" cy="39.5" r="1.4" fill="#FFFFFF" />
      <circle cx="63.5" cy="39.5" r="1.4" fill="#FFFFFF" />
      {isLit && (
        <>
          <circle cx="51" cy="41" r="9" fill="#7CFBFF" opacity="0.35" />
          <circle cx="65" cy="41" r="9" fill="#7CFBFF" opacity="0.35" />
        </>
      )}

      {/* Body chassis */}
      <rect x="22" y="56" width="72" height="31" rx="8" fill="#699968" stroke="#293C2B" strokeWidth="2.8" />
      <rect x="32" y="62" width="52" height="14" rx="4" fill="#9BC68B" stroke="#395238" strokeWidth="1.6" />
      {/* Status LEDs */}
      <circle cx="43" cy="69" r="3" fill={isLit ? '#FFF26B' : '#F6C244'} />
      <circle cx="58" cy="69" r="3" fill={isLit ? '#70FF9E' : '#35C97B'} />
      <circle cx="73" cy="69" r="3" fill={isLit ? '#FF758F' : '#EB5E66'} />

      {/* Left spinning wheel */}
      <motion.g
        style={{ originX: '34px', originY: '90px' }}
        animate={isDriving && !reducedMotion ? { rotate: [0, 360, 720, 360] } : undefined}
        transition={{ duration: 1.45, ease: 'easeInOut' }}
      >
        <circle cx="34" cy="90" r="13" fill="#2D3748" stroke="#1A202C" strokeWidth="2.5" />
        <circle cx="34" cy="90" r="6" fill="#CBD5E0" />
        <line x1="34" y1="84" x2="34" y2="96" stroke="#2D3748" strokeWidth="2" />
        <line x1="28" y1="90" x2="40" y2="90" stroke="#2D3748" strokeWidth="2" />
      </motion.g>

      {/* Right spinning wheel */}
      <motion.g
        style={{ originX: '82px', originY: '90px' }}
        animate={isDriving && !reducedMotion ? { rotate: [0, 360, 720, 360] } : undefined}
        transition={{ duration: 1.45, ease: 'easeInOut' }}
      >
        <circle cx="82" cy="90" r="13" fill="#2D3748" stroke="#1A202C" strokeWidth="2.5" />
        <circle cx="82" cy="90" r="6" fill="#CBD5E0" />
        <line x1="82" y1="84" x2="82" y2="96" stroke="#2D3748" strokeWidth="2" />
        <line x1="76" y1="90" x2="88" y2="90" stroke="#2D3748" strokeWidth="2" />
      </motion.g>
    </motion.svg>
  );
}

/* Animated Robot 2: Cheerful Cyan & Pink Mini Rover */
function MiniRover({
  action,
  triggerKey,
  reducedMotion,
}: {
  action: RobotAction;
  triggerKey: number;
  reducedMotion: boolean;
}) {
  const isLit = action === 'lights';
  const isDriving = action === 'drive';
  const isSpinning = action === 'spin';
  const isDancing = action === 'dance';

  return (
    <motion.svg
      key={`${action}-${isDriving || isSpinning || isDancing ? triggerKey : 0}`}
      viewBox="0 0 110 106"
      fill="none"
      className="h-auto w-full select-none drop-shadow-[0_10px_10px_rgba(32,20,10,0.34)]"
      aria-hidden="true"
      animate={
        reducedMotion
          ? undefined
          : isDriving
            ? { x: [0, -24, 24, 0], rotate: [0, -3, 3, 0] }
            : isSpinning
              ? { rotate: [0, 720], y: [0, -22, 0] }
              : isDancing
                ? { y: [0, -18, 0, -14, 0], scale: [1, 1.08, 0.96, 1.05, 1] }
                : { y: [0, -2, 0] }
      }
      transition={
        isDriving
          ? { duration: 1.45, ease: 'easeInOut' }
          : isSpinning
            ? { duration: 0.78, ease: 'easeInOut' }
            : isDancing
              ? { duration: 0.9, ease: 'easeInOut' }
              : { duration: 2.9, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }
      }
    >
      <ellipse cx="55" cy="96" rx="34" ry="7" fill="#3D2612" opacity="0.28" />

      {/* Top bobble antenna */}
      <line x1="40" y1="22" x2="36" y2="9" stroke="#285266" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="35" cy="8" r={isLit ? 6 : 4.5} fill={isLit ? '#FF9CE3' : '#FF72B6'} stroke="#285266" strokeWidth="2" />
      {isLit && <circle cx="35" cy="8" r="12" fill="#FF9CE3" opacity="0.38" />}

      {/* Cyan rounded head screen */}
      <rect x="26" y="20" width="58" height="36" rx="14" fill="#36CBE8" stroke="#1E5266" strokeWidth="2.8" />
      <rect x="34" y="28" width="42" height="20" rx="8" fill="#102C3D" />
      {/* Happy glowing eyes & smile */}
      <circle cx="46" cy="37" r="3.6" fill={isLit ? '#A6FFFF' : '#7AF8FF'} />
      <circle cx="64" cy="37" r="3.6" fill={isLit ? '#A6FFFF' : '#7AF8FF'} />
      <path d="M48 43 Q55 47 62 43" stroke="#7AF8FF" strokeWidth="2.2" strokeLinecap="round" />
      {isLit && <rect x="34" y="28" width="42" height="20" rx="8" fill="#7AF8FF" opacity="0.22" />}

      {/* Pink boxy rover base */}
      <rect x="22" y="54" width="66" height="28" rx="10" fill="#F285B6" stroke="#6E2A4D" strokeWidth="2.8" />
      <circle cx="40" cy="68" r="4" fill={isLit ? '#FFF47D' : '#FDE047'} />
      <rect x="50" y="64" width="24" height="8" rx="4" fill="#FFF0F7" />

      {/* Spinning wheels */}
      <motion.g
        style={{ originX: '32px', originY: '84px' }}
        animate={isDriving && !reducedMotion ? { rotate: [0, -360, 360, 0] } : undefined}
        transition={{ duration: 1.45, ease: 'easeInOut' }}
      >
        <circle cx="32" cy="84" r="11" fill="#F6B23A" stroke="#6B4311" strokeWidth="2.5" />
        <circle cx="32" cy="84" r="4" fill="#2D3748" />
        <line x1="32" y1="74" x2="32" y2="94" stroke="#B87712" strokeWidth="1.8" />
      </motion.g>
      <motion.g
        style={{ originX: '78px', originY: '84px' }}
        animate={isDriving && !reducedMotion ? { rotate: [0, -360, 360, 0] } : undefined}
        transition={{ duration: 1.45, ease: 'easeInOut' }}
      >
        <circle cx="78" cy="84" r="11" fill="#F6B23A" stroke="#6B4311" strokeWidth="2.5" />
        <circle cx="78" cy="84" r="4" fill="#2D3748" />
        <line x1="78" y1="74" x2="78" y2="94" stroke="#B87712" strokeWidth="1.8" />
      </motion.g>
    </motion.svg>
  );
}

/* Animated Robot 3: Tangerine & Teal 4-Legged Hexa Bot */
function HexaBot({
  action,
  triggerKey,
  reducedMotion,
}: {
  action: RobotAction;
  triggerKey: number;
  reducedMotion: boolean;
}) {
  const isLit = action === 'lights';
  const isDriving = action === 'drive';
  const isSpinning = action === 'spin';
  const isDancing = action === 'dance';

  return (
    <motion.svg
      key={`${action}-${isDriving || isSpinning || isDancing ? triggerKey : 0}`}
      viewBox="0 0 124 108"
      fill="none"
      className="h-auto w-full select-none drop-shadow-[0_10px_10px_rgba(32,20,10,0.34)]"
      aria-hidden="true"
      animate={
        reducedMotion
          ? undefined
          : isDriving
            ? { x: [0, -22, 16, 0], y: [0, -7, 0, -7, 0] }
            : isSpinning
              ? { rotate: [0, -360], y: [0, -16, 0] }
              : isDancing
                ? { y: [0, -22, 0, -14, 0], rotate: [0, 10, -10, 6, 0] }
                : { y: [0, -2.5, 0] }
      }
      transition={
        isDriving
          ? { duration: 1.45, ease: 'easeInOut' }
          : isSpinning
            ? { duration: 0.72, ease: 'easeInOut' }
            : isDancing
              ? { duration: 0.9, ease: 'easeInOut' }
              : { duration: 3.1, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }
      }
    >
      <ellipse cx="62" cy="98" rx="44" ry="7" fill="#3D2612" opacity="0.28" />

      {/* Articulated teal legs — wiggle when walking or dancing */}
      <motion.path
        d="M36 62 L 16 74 L 18 95"
        stroke="#279E9A"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={isDriving || isDancing ? { rotate: [0, -12, 8, -10, 0] } : undefined}
        style={{ originX: '36px', originY: '62px' }}
        transition={{ duration: 0.65 }}
      />
      <motion.path
        d="M46 66 L 34 80 L 38 97"
        stroke="#1E7B78"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={isDriving || isDancing ? { rotate: [0, 10, -10, 8, 0] } : undefined}
        style={{ originX: '46px', originY: '66px' }}
        transition={{ duration: 0.65 }}
      />
      <motion.path
        d="M88 62 L 108 74 L 106 95"
        stroke="#279E9A"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={isDriving || isDancing ? { rotate: [0, 12, -8, 10, 0] } : undefined}
        style={{ originX: '88px', originY: '62px' }}
        transition={{ duration: 0.65 }}
      />
      <motion.path
        d="M78 66 L 90 80 L 86 97"
        stroke="#1E7B78"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={isDriving || isDancing ? { rotate: [0, -10, 10, -8, 0] } : undefined}
        style={{ originX: '78px', originY: '66px' }}
        transition={{ duration: 0.65 }}
      />

      {/* Rounded feet pads */}
      <circle cx="18" cy="95" r="5" fill="#1D4044" />
      <circle cx="38" cy="97" r="4.5" fill="#1D4044" />
      <circle cx="106" cy="95" r="5" fill="#1D4044" />
      <circle cx="86" cy="97" r="4.5" fill="#1D4044" />

      {/* Bright tangerine dome body */}
      <rect x="28" y="24" width="68" height="44" rx="16" fill="#F9962B" stroke="#7A3C0B" strokeWidth="3" />
      <rect x="37" y="33" width="50" height="24" rx="9" fill="#1B2A38" />
      {/* Wide glowing amber eyes */}
      <circle cx="51" cy="45" r="5" fill={isLit ? '#FFF480' : '#FFD166'} />
      <circle cx="73" cy="45" r="5" fill={isLit ? '#FFF480' : '#FFD166'} />
      <circle cx="49.5" cy="43.5" r="1.6" fill="#FFFFFF" />
      <circle cx="71.5" cy="43.5" r="1.6" fill="#FFFFFF" />
      {isLit && (
        <>
          <circle cx="51" cy="45" r="11" fill="#FFF480" opacity="0.34" />
          <circle cx="73" cy="45" r="11" fill="#FFF480" opacity="0.34" />
        </>
      )}

      {/* Dual glowing ears/antennas */}
      <line x1="42" y1="24" x2="36" y2="12" stroke="#7A3C0B" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="82" y1="24" x2="88" y2="12" stroke="#7A3C0B" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="36" cy="11" r={isLit ? 5.5 : 4} fill={isLit ? '#7CFBFF' : '#3CE6D2'} stroke="#1B4F4A" strokeWidth="1.8" />
      <circle cx="88" cy="11" r={isLit ? 5.5 : 4} fill={isLit ? '#7CFBFF' : '#3CE6D2'} stroke="#1B4F4A" strokeWidth="1.8" />
    </motion.svg>
  );
}

/* Far-Right Repair Station: Robot being fixed + loose wires + screwdriver + soldering iron */
function RepairBayBot({
  isFixing,
  triggerKey,
  reducedMotion,
}: {
  isFixing: boolean;
  triggerKey: number;
  reducedMotion: boolean;
}) {
  return (
    <motion.svg
      viewBox="0 0 210 132"
      fill="none"
      className="h-auto w-full select-none drop-shadow-[0_8px_8px_rgba(32,20,10,0.28)]"
      aria-hidden="true"
    >
      {/* Tabletop contact shadows */}
      <ellipse cx="78" cy="100" rx="52" ry="12" fill="#3D2612" opacity="0.26" />
      <ellipse cx="145" cy="106" rx="34" ry="7" fill="#3D2612" opacity="0.22" />
      <ellipse cx="176" cy="94" rx="22" ry="5.5" fill="#3D2612" opacity="0.2" />

      {/* Loose colorful wires sprawling across the wood */}
      <path
        d="M14 96 C26 112, 48 118, 66 106 C76 99, 86 118, 108 114"
        stroke="#DC4C4C"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Exposed copper wire tip */}
      <line x1="14" y1="96" x2="9" y2="92" stroke="#E0A458" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M28 114 C40 124, 62 126, 78 116 C92 108, 114 123, 134 118"
        stroke="#2B86C5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line x1="28" y1="114" x2="23" y2="117" stroke="#E0A458" strokeWidth="1.9" strokeLinecap="round" />
      <path
        d="M96 98 C108 106, 116 94, 128 101"
        stroke="#F4C430"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Tiny unplugged white wire connector */}
      <rect x="125" y="96" width="11" height="8" rx="2" fill="#F2EFE9" stroke="#3B352D" strokeWidth="1.6" />
      <line x1="136" y1="98.5" x2="140" y2="98.5" stroke="#B7BFC7" strokeWidth="1.6" />
      <line x1="136" y1="101.5" x2="140" y2="101.5" stroke="#B7BFC7" strokeWidth="1.6" />

      {/* Soldering iron power cord attached to the handle end (201, 41) */}
      <path
        d="M201 41 C209 47, 207 68, 199 81 C193 90, 199 102, 208 107"
        stroke="#2B3038"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Screwdriver resting on the table (front-right angle) */}
      <g transform="translate(114, 96) rotate(12)">
        {/* Metallic shaft */}
        <rect x="34" y="5" width="44" height="5" rx="2" fill="#CBD5E1" stroke="#2D3748" strokeWidth="1.8" />
        {/* Flat/Phillips tip */}
        <polygon points="78,4.5 88,6.5 88,8.5 78,10.5" fill="#94A3B8" stroke="#2D3748" strokeWidth="1.4" />
        {/* Bolster collar */}
        <rect x="31" y="3" width="5" height="9" rx="1.5" fill="#334155" />
        {/* Yellow-orange molded handle */}
        <rect x="0" y="0" width="33" height="15" rx="6.5" fill="#F59E0B" stroke="#5C3206" strokeWidth="2.1" />
        <rect x="6" y="4" width="21" height="2.6" rx="1.3" fill="#FDE68A" opacity="0.85" />
        <rect x="6" y="8.8" width="21" height="2.6" rx="1.3" fill="#B45309" opacity="0.5" />
      </g>

      {/* Soldering iron lying diagonally on far right */}
      <g transform="translate(128, 78) rotate(-32)">
        {/* Heated tip glow */}
        {!reducedMotion && (
          <motion.circle
            cx="6"
            cy="7.5"
            r={isFixing ? 10 : 7}
            fill="#FB923C"
            opacity={isFixing ? 0.48 : 0.25}
            animate={{ opacity: [0.18, 0.42, 0.18], scale: [0.92, 1.15, 0.92] }}
            style={{ originX: '6px', originY: '7.5px' }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        {/* Tapered glowing copper tip */}
        <polygon points="0,7.5 14,4.5 14,10.5" fill="#F97316" stroke="#7C2D12" strokeWidth="1.6" />
        {/* Metal barrel */}
        <rect x="14" y="4" width="26" height="7" rx="1.5" fill="#CBD5E1" stroke="#334155" strokeWidth="1.8" />
        {/* Heat-shield collar */}
        <rect x="38" y="2" width="6" height="11" rx="2" fill="#64748B" stroke="#1E293B" strokeWidth="1.8" />
        {/* Teal-blue insulated handle */}
        <rect x="44" y="1" width="38" height="13" rx="5.5" fill="#0E7490" stroke="#0B3B4A" strokeWidth="2.1" />
        <rect x="46" y="3.5" width="12" height="8" rx="2" fill="#1E293B" opacity="0.45" />
        <circle cx="71" cy="7.5" r="2.2" fill={isFixing ? '#4ADE80' : '#F87171'} />
      </g>

      {/* Delicate animated rosin smoke wisp rising directly from heated tip (132, 81) */}
      {!reducedMotion && (
        <motion.path
          d="M132 81 Q127 68 134 59 Q140 50 133 40"
          stroke="#F8FAFC"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          initial={{ opacity: 0.15, y: 2 }}
          animate={{ opacity: [0.12, 0.58, 0.08], y: [2, -7, -14] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Robot under repair — reclined slightly back on the workbench */}
      <motion.g
        key={isFixing ? triggerKey : 0}
        style={{ originX: '76px', originY: '88px' }}
        animate={
          reducedMotion
            ? undefined
            : isFixing
              ? { rotate: [-9, -13, -7, -10, -9], y: [0, -3, 0] }
              : { rotate: -9 }
        }
        transition={{ duration: 0.55, ease: 'easeInOut' }}
      >
        {/* Left & right little resting legs */}
        <rect x="44" y="84" width="12" height="15" rx="4" fill="#64748B" stroke="#1E293B" strokeWidth="2.2" />
        <rect x="78" y="84" width="12" height="15" rx="4" fill="#64748B" stroke="#1E293B" strokeWidth="2.2" />

        {/* Left dangling arm */}
        <path
          d="M36 62 L22 72 L24 85"
          stroke="#64748B"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="86" r="4.5" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.8" />

        {/* Right arm resting bent upward */}
        <path
          d="M98 62 L112 70 L110 81"
          stroke="#64748B"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="110" cy="82" r="4.5" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.8" />

        {/* Bent antenna */}
        <path
          d="M68 25 L64 13 L73 9"
          stroke="#334155"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="74" cy="9" r="4.2" fill={isFixing ? '#4ADE80' : '#FACC15'} stroke="#1E293B" strokeWidth="1.8" />

        {/* Robot body shell (periwinkle blue & cream) */}
        <rect x="35" y="54" width="64" height="36" rx="9" fill="#6C8FD6" stroke="#22355E" strokeWidth="2.6" />

        {/* Recessed open circuit bay */}
        <rect x="44" y="60" width="44" height="24" rx="4" fill="#17382B" stroke="#22355E" strokeWidth="1.8" />
        {/* Tiny PCB traces & chip inside */}
        <rect x="50" y="65" width="12" height="10" rx="1.5" fill="#1E293B" stroke="#86EFAC" strokeWidth="1.2" />
        <line x1="62" y1="68" x2="80" y2="68" stroke="#86EFAC" strokeWidth="1.5" />
        <line x1="62" y1="73" x2="76" y2="73" stroke="#FDE047" strokeWidth="1.5" />
        <circle cx="80" cy="68" r="2.2" fill={isFixing ? '#4ADE80' : '#FB923C'} />
        <circle cx="76" cy="73" r="2" fill="#38BDF8" />

        {/* Loose wires poking right out of the open chest */}
        <path d="M56 76 C52 86, 44 88, 38 96" stroke="#EF4444" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M68 78 C72 88, 84 90, 96 96" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />

        {/* Hinged-open chest hatch door swung to the right */}
        <polygon
          points="88,60 107,52 107,76 88,84"
          fill="#DCE6F7"
          stroke="#22355E"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="101" cy="65" r="2" fill="#64748B" />

        {/* Head */}
        <rect x="41" y="23" width="52" height="33" rx="11" fill="#DCE6F7" stroke="#22355E" strokeWidth="2.6" />
        <rect x="48" y="30" width="38" height="19" rx="6" fill="#1A2639" />

        {/* Eyes: left X/sleepy repair eye, right soft blinking eye */}
        <path d="M56 36 L63 43 M63 36 L56 43" stroke={isFixing ? '#6EF7A3' : '#93C5FD'} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="76" cy="39.5" r="3.8" fill={isFixing ? '#6EF7A3' : '#FDE047'} />
        <circle cx="74.8" cy="38.2" r="1.2" fill="#FFFFFF" />

        {/* Little spark burst inside the open panel when tapped */}
        {isFixing && !reducedMotion && (
          <g>
            <path
              d="M66 56 L62 66 L70 66 L64 77"
              stroke="#FEF08A"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="67" cy="66" r="13" fill="#7CFBFF" opacity="0.28" />
          </g>
        )}
      </motion.g>
    </motion.svg>
  );
}

export function PageFiveRobotics(_props: ScrapbookPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [botActions, setBotActions] = useState<Record<'wheelie' | 'rover' | 'hexa', RobotAction>>({
    wheelie: 'idle',
    rover: 'idle',
    hexa: 'idle',
  });
  const [boardAction, setBoardAction] = useState<RobotAction>('idle');
  const [isRepairActive, setIsRepairActive] = useState(false);
  const [triggerKey, setTriggerKey] = useState(0);
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [pulseCount, setPulseCount] = useState(0);
  const [burst, setBurst] = useState<{ id: number; text: string } | null>(null);

  const runCommand = (
    target: BotId,
    action: RobotAction,
    label: string,
    burstText: string,
    freq = 520,
  ) => {
    setBoardAction(action);
    setActiveLabel(label);
    setTriggerKey((k) => k + 1);
    setPulseCount((c) => c + 1);
    setBurst({ id: Date.now(), text: burstText });

    if (target === 'repair') {
      setIsRepairActive(true);
      window.setTimeout(() => setIsRepairActive(false), 1100);
    } else if (target === 'all') {
      setBotActions({ wheelie: action, rover: action, hexa: action });
    } else {
      setBotActions((prev) => ({ ...prev, [target]: action }));
    }

    if (action === 'dance') {
      playSoftChime([523, 659, 784, 1046], 0.1, 'triangle');
    } else {
      playRobotBeep(freq);
    }

    window.setTimeout(() => {
      setBurst((curr) => (curr && curr.text === burstText ? null : curr));
    }, 1000);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1D3542]">
      {/* Clean-table robotics classroom illustration — no baked-in robots on the front desk */}
      <img
        src={roboticsCleanBg}
        alt="Cheerful high-school robotics classroom with smiling students coding on laptops and an open wooden workbench"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
      />

      {/* Interactive Live Code Screen on the green chalkboard */}
      <button
        type="button"
        onClick={() => runCommand('all', 'lights', 'Chalkboard Code', 'GLOW ON!', 640)}
        aria-label="Run chalkboard code on all robots"
        title="Tap the chalkboard to run code!"
        className="absolute left-[24.5%] top-[16.5%] z-20 flex h-[23%] w-[19%] flex-col justify-center overflow-hidden rounded-md border border-[#96F8FF]/45 bg-[#0D4648]/80 px-2 py-1.5 text-left font-mono text-[8px] leading-snug text-[#D6FFFF] shadow-[0_0_20px_rgba(94,234,212,0.28)] backdrop-blur-[1px] transition-transform hover:scale-[1.03] sm:text-[9.5px] lg:text-[10.5px] cursor-pointer"
      >
        <div className="mb-0.5 flex items-center gap-1 opacity-90">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              boardAction === 'idle' ? 'bg-[#94F8FF]' : 'bg-[#6EF7A3] animate-pulse'
            }`}
          />
          <span className="truncate font-semibold text-white">lab.py</span>
        </div>
        {CODE_SNIPPETS[boardAction].map((line, i) => (
          <div key={i} className="truncate">
            {line}
          </div>
        ))}
      </button>

      {/* Subtle signal pulse flying from students' laptops to the robots */}
      <AnimatePresence>
        {pulseCount > 0 && !prefersReducedMotion && (
          <motion.span
            key={pulseCount}
            initial={{ left: '68%', top: '53%', opacity: 0.95, scale: 0.4 }}
            animate={{ left: '43%', top: '66%', opacity: 0, scale: 1.9 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="pointer-events-none absolute z-15 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#7CF7FF] bg-[#7CF7FF]/30"
          />
        )}
      </AnimatePresence>

      {/* REAL ANIMATED ROBOTS aligned squarely along the wooden tabletop perspective */}
      <button
        type="button"
        onClick={() => runCommand('wheelie', 'drive', 'Wheelie Bot', 'Vroom!', 460)}
        aria-label="Drive Wheelie Bot"
        title="Tap Wheelie Bot to drive!"
        className="absolute bottom-[25.5%] left-[25%] z-20 w-[82px] cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none sm:w-[100px] lg:w-[114px]"
      >
        <WheelieBot
          action={botActions.wheelie}
          triggerKey={triggerKey}
          reducedMotion={Boolean(prefersReducedMotion)}
        />
      </button>

      <button
        type="button"
        onClick={() => runCommand('rover', 'spin', 'Mini Rover', 'Spin 360°!', 620)}
        aria-label="Spin Mini Rover"
        title="Tap Mini Rover to spin!"
        className="absolute bottom-[24%] left-[37.5%] z-20 w-[74px] cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none sm:w-[90px] lg:w-[102px]"
      >
        <MiniRover
          action={botActions.rover}
          triggerKey={triggerKey}
          reducedMotion={Boolean(prefersReducedMotion)}
        />
      </button>

      <button
        type="button"
        onClick={() => runCommand('hexa', 'dance', 'Hexa Bot', 'Boogie!', 740)}
        aria-label="Dance Hexa Bot"
        title="Tap Hexa Bot to dance!"
        className="absolute bottom-[22%] left-[48.5%] z-20 w-[84px] cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none sm:w-[102px] lg:w-[116px]"
      >
        <HexaBot
          action={botActions.hexa}
          triggerKey={triggerKey}
          reducedMotion={Boolean(prefersReducedMotion)}
        />
      </button>

      {/* Robot being repaired on the far right of the table with screwdriver, soldering iron & loose wires */}
      <button
        type="button"
        onClick={() => runCommand('repair', 'repair', 'Repair Bot', 'Bzzt! Fixing!', 390)}
        aria-label="Fix the robot on the right side of the table"
        title="Tap the repair bench to test the circuit!"
        className="absolute bottom-[18.5%] left-[59%] z-20 w-[124px] cursor-pointer transition-transform hover:scale-[1.03] focus-visible:outline-none sm:w-[168px] lg:w-[206px]"
      >
        <RepairBayBot
          isFixing={isRepairActive}
          triggerKey={triggerKey}
          reducedMotion={Boolean(prefersReducedMotion)}
        />
      </button>

      {/* Subtle centered burst badge above the workbench */}
      <AnimatePresence>
        {burst && (
          <motion.div
            key={burst.id}
            initial={{ opacity: 0, y: 12, scale: 0.86 }}
            animate={{ opacity: 1, y: -6, scale: 1.04 }}
            exit={{ opacity: 0, y: -22, scale: 0.92 }}
            transition={{ duration: 0.55 }}
            className="pointer-events-none absolute bottom-[45%] left-[48%] z-30 -translate-x-1/2 rounded-full border border-[#8BF8FF] bg-[#0B2C3B]/92 px-3 py-1 font-mono text-[11px] font-bold text-[#9CFFFB] shadow-lg"
          >
            {burst.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stacked corner title balloons */}
      <div className="pointer-events-none absolute left-4 top-3 z-20 flex flex-col items-start gap-1.5">
        <div className="rounded-full border border-[#E2D9C8] bg-white/95 px-3 py-1 shadow-sm backdrop-blur-[2px]">
          <p className="font-display text-xs font-semibold tracking-tight text-[#2C241D] sm:text-[13px]">
            Some of Sana&rsquo;s Interests:
          </p>
        </div>
        <div className="rounded-lg border border-[#6AC7DC]/60 bg-[#0F2C38]/86 px-3 py-1.5 shadow-md backdrop-blur-[2px]">
          <p className="font-display text-sm font-semibold text-[#F0FCFF] sm:text-base">
            Robotics Class
          </p>
          <p className="font-mono text-[10px] text-[#9FE7F5]">
            {activeLabel ? `Active: ${activeLabel}` : 'Tap robots or commands below'}
          </p>
        </div>
      </div>

      {/* Bottom Interactive Coding Command Deck */}
      <div className="absolute inset-x-0 bottom-3 z-30 flex justify-center px-3">
        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#6BD6EC]/50 bg-[#0D2936]/90 px-2.5 py-1.5 shadow-lg backdrop-blur-sm">
          {(
            [
              { id: 'drive', label: 'drive()', color: 'bg-[#20839C] hover:bg-[#2A9CB9]', text: 'Rolling!', freq: 460 },
              { id: 'spin', label: 'spin()', color: 'bg-[#B04B8C] hover:bg-[#C95AA2]', text: 'Spin 360°!', freq: 620 },
              { id: 'lights', label: 'lights()', color: 'bg-[#2B8C74] hover:bg-[#35A88B]', text: 'Lights ON!', freq: 560 },
              { id: 'dance', label: 'dance()', color: 'bg-[#C47A29] hover:bg-[#DC8D34]', text: 'Dance Party!', freq: 720 },
            ] as const
          ).map((cmd) => (
            <button
              key={cmd.id}
              type="button"
              onClick={() => runCommand('all', cmd.id, cmd.label, cmd.text, cmd.freq)}
              className={`min-h-[30px] rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold text-white transition-transform active:scale-95 cursor-pointer ${cmd.color} ${
                boardAction === cmd.id ? 'ring-2 ring-white/85' : ''
              }`}
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
