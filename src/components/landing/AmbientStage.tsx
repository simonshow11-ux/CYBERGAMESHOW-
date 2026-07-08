import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Lightweight 3D backdrop reused on the ContactSection.
 * Same DNA as HeroStage (Tron grid + drifting particles) but without orbits,
 * reflector floor, or postprocessing — so we can run it as a second canvas
 * on the page without doubling WebGL cost.
 */

const COLORS = {
  blue: '#00AEEF',
  pink: '#ED008C',
  bg: '#07070F',
  void: '#040408',
}

function GridFloor() {
  const matRef = useRef<THREE.ShaderMaterial>(null)

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms['uTime']!.value = clock.elapsedTime
  })

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(COLORS.blue) },
      uAccent: { value: new THREE.Color(COLORS.pink) },
    }),
    [],
  )

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.6, 0]}>
      <planeGeometry args={[60, 60, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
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
            vec2 coord = (vUv - 0.5) * 60.0;
            coord.y += uTime * 0.8;

            float minor = gridLine(coord, 1.5);
            float major = gridLine(coord * 0.2, 1.0);

            float dist = length(vUv - 0.5) * 2.0;
            float falloff = smoothstep(1.1, 0.05, dist);

            vec3 lineColor = mix(uColor, uAccent, smoothstep(0.7, 1.1, dist));
            float alpha = (minor * 0.18 + major * 0.55) * falloff;

            gl_FragColor = vec4(lineColor, alpha);
          }
        `}
      />
    </mesh>
  )
}

function Particles({ count = 100 }: { count?: number }) {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 22
      arr[i * 3 + 1] = Math.random() * 9 - 1.5
      arr[i * 3 + 2] = (Math.random() - 0.5) * 14
    }
    return arr
  }, [count])

  const ref = useRef<THREE.Points>(null!)
  useFrame((_, delta) => {
    if (!ref.current) return
    const positionsAttr = ref.current.geometry.attributes['position'] as THREE.BufferAttribute
    const arr = positionsAttr.array as Float32Array
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += delta * 0.14
      if (arr[i * 3 + 1]! > 7.5) arr[i * 3 + 1] = -1.5
    }
    positionsAttr.needsUpdate = true
  })

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        size={0.03}
        color={COLORS.blue}
        sizeAttenuation
        transparent
        opacity={0.45}
        depthWrite={false}
        toneMapped={false}
      />
    </Points>
  )
}

function StaticFallback() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 opacity-30"
      style={{
        backgroundImage:
          'linear-gradient(rgba(0,174,239,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(0,174,239,0.4) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
      }}
    />
  )
}

export function AmbientStage({
  isMobile = false,
  active = true,
}: {
  isMobile?: boolean
  /** When false, the WebGL render loop pauses (canvas stays mounted for fast resume). */
  active?: boolean
}) {
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(q.matches)
    update()
    q.addEventListener('change', update)
    return () => q.removeEventListener('change', update)
  }, [])

  if (reducedMotion) return <StaticFallback />

  return (
    <Canvas
      className="absolute inset-0"
      gl={{ antialias: false, powerPreference: 'low-power', alpha: false }}
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.5, 7], fov: 55 }}
      frameloop={active ? 'always' : 'never'}
    >
      <fog attach="fog" args={[COLORS.bg, 4, 22]} />
      <color attach="background" args={[COLORS.void]} />

      <ambientLight intensity={0.15} />
      <pointLight position={[0, 4, 4]} intensity={1.0} color={COLORS.blue} distance={20} />
      <pointLight position={[-4, 2, 2]} intensity={0.5} color={COLORS.pink} distance={18} />

      <GridFloor />
      <Particles count={isMobile ? 50 : 120} />
    </Canvas>
  )
}
