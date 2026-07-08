import { useMemo, useRef, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial, Float, Points, PointMaterial } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { type MotionValue } from 'framer-motion'
import * as THREE from 'three'

// ----------------------------------------------------------------------------
// Configuration — palette taken from tailwind.config.js cyber-* colors
// ----------------------------------------------------------------------------
const COLORS = {
  blue: '#00AEEF',
  pink: '#ED008C',
  gold: '#FFD700',
  bg: '#07070F',
  void: '#040408',
}

// ----------------------------------------------------------------------------
// Tron-grid floor — procedural shader for an infinite glowing grid
// ----------------------------------------------------------------------------
function GridFloor() {
  const matRef = useRef<THREE.ShaderMaterial>(null)

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms['uTime']!.value = clock.elapsedTime
  })

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(COLORS.blue) },
    uAccent: { value: new THREE.Color(COLORS.pink) },
  }), [])

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.6, 0]}>
      <planeGeometry args={[60, 60, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        vertexShader={/* glsl */`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */`
          varying vec2 vUv;
          uniform float uTime;
          uniform vec3 uColor;
          uniform vec3 uAccent;

          float gridLine(vec2 uv, float thickness) {
            vec2 grid = abs(fract(uv - 0.5) - 0.5) / fwidth(uv);
            float line = min(grid.x, grid.y);
            return 1.0 - min(line, thickness) / thickness;
          }

          void main() {
            // World-space scaled coords with subtle z-axis drift (movement toward camera)
            vec2 coord = (vUv - 0.5) * 60.0;
            coord.y += uTime * 1.2;

            float minor = gridLine(coord, 1.5);
            float major = gridLine(coord * 0.2, 1.0);

            // Distance falloff from center (radial vignette on the floor)
            float dist = length(vUv - 0.5) * 2.0;
            float falloff = smoothstep(1.1, 0.05, dist);

            // Mostly cyan, accent pink only at the far horizon (dist > 0.7)
            vec3 lineColor = mix(uColor, uAccent, smoothstep(0.7, 1.1, dist));
            float alpha = (minor * 0.25 + major * 0.7) * falloff;

            gl_FragColor = vec4(lineColor, alpha);
          }
        `}
      />
    </mesh>
  )
}

// ----------------------------------------------------------------------------
// Reflector floor underneath the grid — gives the logo and orbits a wet shine
// ----------------------------------------------------------------------------
function ReflectorFloor() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.601, 0]}>
      <planeGeometry args={[60, 60]} />
      <MeshReflectorMaterial
        blur={[400, 100]}
        resolution={512}
        mixBlur={1}
        mixStrength={6}
        roughness={1}
        depthScale={1}
        minDepthThreshold={0.85}
        maxDepthThreshold={1}
        color="#040408"
        metalness={0.7}
        mirror={0.5}
      />
    </mesh>
  )
}

// ----------------------------------------------------------------------------
// Three orbiting icons (one per round) — round-specific geometry + color
// ----------------------------------------------------------------------------
type OrbitIconProps = {
  geometry: 'icosa' | 'torus' | 'box'
  color: string
  radius: number
  speed: number
  yOffset: number
  phase: number
}

function OrbitIcon({ geometry, color, radius, speed, yOffset, phase }: OrbitIconProps) {
  const ref = useRef<THREE.Mesh>(null!)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase
    ref.current.position.x = Math.cos(t) * radius
    ref.current.position.z = Math.sin(t) * radius
    ref.current.position.y = yOffset + Math.sin(t * 1.5) * 0.15
    ref.current.rotation.x += 0.005
    ref.current.rotation.y += 0.008
  })

  return (
    <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.3}>
      <mesh ref={ref}>
        {geometry === 'icosa' && <icosahedronGeometry args={[0.35, 0]} />}
        {geometry === 'torus' && <torusGeometry args={[0.32, 0.1, 12, 32]} />}
        {geometry === 'box' && <boxGeometry args={[0.5, 0.5, 0.05]} />}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.6}
          toneMapped={false}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>
    </Float>
  )
}

// ----------------------------------------------------------------------------
// Atmospheric particles drifting upward — stage lights / dust
// ----------------------------------------------------------------------------
function Particles({ count = 300 }: { count?: number }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 24
      arr[i * 3 + 1] = Math.random() * 10 - 1.5
      arr[i * 3 + 2] = (Math.random() - 0.5) * 16
    }
    return arr
  }, [count])

  const ref = useRef<THREE.Points>(null!)
  useFrame((_, delta) => {
    if (!ref.current) return
    const positionsAttr = ref.current.geometry.attributes['position'] as THREE.BufferAttribute
    const arr = positionsAttr.array as Float32Array
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += delta * 0.18
      if (arr[i * 3 + 1]! > 8) arr[i * 3 + 1] = -1.5
    }
    positionsAttr.needsUpdate = true
  })

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        size={0.035}
        color={COLORS.blue}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
        toneMapped={false}
      />
    </Points>
  )
}

// ----------------------------------------------------------------------------
// Camera rig — combines mouse parallax with scroll-driven camera dolly.
// As the user scrolls past the hero, the camera dives forward (z↓) and
// looks down toward the floor, giving a "diving into the arena" feel.
// ----------------------------------------------------------------------------
function CameraRig({ scrollRef, isMobile }: { scrollRef: React.MutableRefObject<number>; isMobile: boolean }) {
  const mouse = useRef({ x: 0, y: 0 })
  const baseZ = isMobile ? 8.5 : 7
  const baseY = 1.5

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame(({ camera }) => {
    const s = scrollRef.current // 0..1 over hero
    // Dolly forward (z decreases) and rise/look-down as scroll progresses
    const dollyZ = baseZ - s * 4.0
    const liftY = baseY + s * 1.6
    const targetX = mouse.current.x * 0.5
    const targetY = liftY + mouse.current.y * 0.3
    camera.position.x += (targetX - camera.position.x) * 0.06
    camera.position.y += (targetY - camera.position.y) * 0.06
    camera.position.z += (dollyZ - camera.position.z) * 0.06
    // Look-target also lowers a bit so the floor fills the frame at the end
    const lookY = 0.5 - s * 1.2
    camera.lookAt(0, lookY, 0)
  })

  return null
}

// ----------------------------------------------------------------------------
// Main scene — assembled from the pieces above
// ----------------------------------------------------------------------------
function Scene({ isMobile, scrollRef }: {
  isMobile: boolean
  scrollRef: React.MutableRefObject<number>
}) {
  return (
    <>
      <fog attach="fog" args={[COLORS.bg, 4, 22]} />
      <color attach="background" args={[COLORS.void]} />

      <ambientLight intensity={0.15} />
      <pointLight position={[0, 4, 4]} intensity={1.5} color={COLORS.blue} distance={20} />
      <pointLight position={[-4, 2, 2]} intensity={0.8} color={COLORS.pink} distance={18} />
      <pointLight position={[4, 2, 2]} intensity={0.6} color={COLORS.gold} distance={15} />

      {!isMobile && <ReflectorFloor />}
      <GridFloor />

      {/* No 3D logo here — the HTML <h1> in HeroOverlay owns the headline.
          The 3D scene is atmospheric backdrop only (grid, orbits, particles). */}

      {/* Three orbiting round icons — one per game round. */}
      <OrbitIcon geometry="icosa" color={COLORS.blue} radius={isMobile ? 2.8 : 4.2} speed={0.32} yOffset={1.4} phase={0} />
      <OrbitIcon geometry="torus" color={COLORS.pink} radius={isMobile ? 3.0 : 4.4} speed={0.26} yOffset={-0.4} phase={Math.PI * 0.66} />
      <OrbitIcon geometry="box" color={COLORS.gold} radius={isMobile ? 2.7 : 4.0} speed={0.30} yOffset={0.4} phase={Math.PI * 1.33} />

      <Particles count={isMobile ? 80 : 280} />

      <CameraRig scrollRef={scrollRef} isMobile={isMobile} />

      {isMobile ? (
        <EffectComposer>
          <Bloom intensity={0.7} luminanceThreshold={0.4} luminanceSmoothing={0.4} mipmapBlur />
        </EffectComposer>
      ) : (
        <EffectComposer>
          <Bloom intensity={0.85} luminanceThreshold={0.35} luminanceSmoothing={0.4} mipmapBlur />
          <ChromaticAberration
            offset={[0.0004, 0.0004] as unknown as THREE.Vector2}
            blendFunction={BlendFunction.NORMAL}
            radialModulation={false}
            modulationOffset={0}
          />
        </EffectComposer>
      )}
    </>
  )
}

// ----------------------------------------------------------------------------
// Public component — Canvas wrapper with reduced-motion gate + mobile detect.
// Accepts an optional `progress` MotionValue (0..1 across the hero section)
// that drives the scroll-linked camera dolly + logo fade.
// ----------------------------------------------------------------------------
export function HeroStage({ progress }: { progress?: MotionValue<number> }) {
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  // Pause the render loop once the hero is fully scrolled past — saves a
  // continuous WebGL frame budget while the user reads the rest of the page.
  const [frameloop, setFrameloop] = useState<'always' | 'never'>('always')
  const scrollRef = useRef(0)

  useEffect(() => {
    if (!progress) return
    let paused = false
    const unsubscribe = progress.on('change', (latest) => {
      scrollRef.current = latest
      const shouldPause = latest >= 0.98
      if (shouldPause !== paused) {
        paused = shouldPause
        setFrameloop(shouldPause ? 'never' : 'always')
      }
    })
    return unsubscribe
  }, [progress])

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileQuery = window.matchMedia('(max-width: 640px)')
    const update = () => {
      setReducedMotion(motionQuery.matches)
      setIsMobile(mobileQuery.matches)
    }
    update()
    motionQuery.addEventListener('change', update)
    mobileQuery.addEventListener('change', update)
    return () => {
      motionQuery.removeEventListener('change', update)
      mobileQuery.removeEventListener('change', update)
    }
  }, [])

  if (reducedMotion) {
    return <StaticHeroFallback />
  }

  return (
    <Canvas
      className="absolute inset-0"
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
      dpr={[1, 1.75]}
      camera={{ position: [0, 1.5, isMobile ? 8.5 : 7], fov: isMobile ? 60 : 50 }}
      frameloop={frameloop}
    >
      <Scene isMobile={isMobile} scrollRef={scrollRef} />
    </Canvas>
  )
}

// Static CSS-only fallback for users who prefer reduced motion (no WebGL cost).
function StaticHeroFallback() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-cyber-void via-cyber-bg to-cyber-dark">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(0,174,239,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(0,174,239,0.4) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <h1 className="font-display text-7xl sm:text-9xl text-cyber-blue [text-shadow:0_0_30px_rgba(0,174,239,0.7),0_0_80px_rgba(0,174,239,0.35)] tracking-wider">
          CYBERGAMESHOW
        </h1>
      </div>
    </div>
  )
}

// Forward the fallback so the route-level Suspense boundary can reuse it.
export { StaticHeroFallback }
