import { Suspense, useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Environment, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

useGLTF.preload('/gltf/thanos/Blender.gltf')

// ── Scroll-animated model ──────────────────────────────────────────────────
function ThanosModel({ scrollRef }: { scrollRef: React.MutableRefObject<number> }) {
  const { scene } = useGLTF('/gltf/thanos/Blender.gltf')
  const groupRef = useRef<THREE.Group>(null)
  const { camera } = useThree()

  // Lerp model and camera on every frame based on scroll progress
  useFrame(() => {
    const t = scrollRef.current          // 0 = hero, 1 = about
    const ease = t * t * (3 - 2 * t)    // smoothstep

    if (groupRef.current) {
      // Hero:  full body — scale 1.6, Y -1.2, centered
      // About: zoomed face — scale 3.6, Y -5.2 (body pushes down, face fills frame)
      //        + shift left so face lands in the left column
      const s = THREE.MathUtils.lerp(1.6, 3.6, ease)
      groupRef.current.scale.setScalar(s)
      groupRef.current.position.y = THREE.MathUtils.lerp(-1.2, -5.2, ease)
      groupRef.current.position.x = THREE.MathUtils.lerp(0, -1.4, ease)
    }

    // Keep FOV steady — the scale/position change handles the "zoom"
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = 50
    cam.position.z = 4
    cam.updateProjectionMatrix()
  })

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  )
}

function LoadingFallback() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.5
  })
  return (
    <mesh ref={ref}>
      <torusGeometry args={[0.6, 0.08, 16, 60]} />
      <meshStandardMaterial color="#888" roughness={0.4} metalness={0.6} />
    </mesh>
  )
}

// ── Main page component ────────────────────────────────────────────────────
const Hero = () => {
  const scrollRef = useRef(0)

  // Track scroll progress [0, 1] across the full scrollable height
  useEffect(() => {
    const handleScroll = () => {
      const maxScroll = document.body.scrollHeight - window.innerHeight
      scrollRef.current = maxScroll > 0 ? window.scrollY / maxScroll : 0
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    // Two-section wrapper — 200vh total height
    <div className="relative" style={{ height: '200vh' }}>

      {/* ── Fixed 3D Canvas (stays put while page scrolls) ── */}
      <div className="fixed inset-0 z-20 pointer-events-none">
        <Canvas
          camera={{ position: [0, 0, 4], fov: 50 }}
          gl={{ alpha: true, antialias: true }}
          style={{ background: 'transparent', width: '100%', height: '100%' }}
        >
          <ambientLight intensity={1.8} />
          <directionalLight position={[4, 8, 4]} intensity={2.5} castShadow />
          <directionalLight position={[-3, 2, -2]} intensity={0.8} />
          <pointLight position={[0, 5, 2]} intensity={1} />
          <Environment preset="city" />
          <Suspense fallback={<LoadingFallback />}>
            <ThanosModel scrollRef={scrollRef} />
          </Suspense>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.8}
          />
        </Canvas>
      </div>

      {/* ══════════════════════════════════════════════════════════
          SECTION 1 — Hero
      ══════════════════════════════════════════════════════════ */}
      <section className="relative h-screen w-full bg-white">

        {/* Left: Hello */}
        <div className="absolute left-0 top-0 h-full z-10 flex items-center pl-[6vw] pointer-events-none">
          <span
            className="font-bold tracking-tight text-gray-900 leading-none select-none"
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(3.5rem, 9vw, 9rem)',
            }}
          >
            Hello
          </span>
        </div>

        {/* Right: Ramesh Speaking */}
        <div className="absolute right-0 top-0 h-full z-10 flex items-center pr-[6vw] pointer-events-none">
          <span
            className="font-bold tracking-tight text-gray-900 leading-none select-none text-right"
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(2rem, 5.5vw, 6rem)',
            }}
          >
            Ramesh
            <br />
            Speaking
          </span>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs text-gray-400 tracking-widest uppercase">Scroll</span>
          <svg width="16" height="24" viewBox="0 0 16 24" fill="none">
            <rect x="1" y="1" width="14" height="22" rx="7" stroke="#ccc" strokeWidth="1.5" />
            <circle cx="8" cy="7" r="2.5" fill="#999" className="animate-pulse" />
          </svg>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          SECTION 2 — About
      ══════════════════════════════════════════════════════════ */}
      <section className="relative h-screen w-full bg-white flex items-center">

        {/* Left col — 3D model lives here (via fixed canvas), empty space */}
        <div className="w-1/2 h-full" />

        {/* Right col — About content */}
        <div className="w-1/2 h-full flex flex-col justify-center pr-[8vw] pl-6 z-10">

          <p
            className="text-xs font-semibold tracking-[0.25em] uppercase text-gray-400 mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            About Me
          </p>

          <h2
            className="font-bold text-gray-900 leading-tight mb-6"
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
              letterSpacing: '-0.03em',
            }}
          >
            Dr Ramesh
            <br />
            Aravind
          </h2>

          <p
            className="text-gray-500 leading-relaxed"
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 'clamp(0.95rem, 1.4vw, 1.1rem)',
              maxWidth: '520px',
            }}
          >
            Dr Ramesh Aravind is a distinguished Indian actor, director, and television
            host whose illustrious career spans over three decades. Renowned for his
            remarkable versatility, Ramesh has captivated audiences across multiple
            languages, including Kannada, Tamil, and Telugu.
          </p>

          <div className="flex gap-8 mt-10">
            <div>
              <p
                className="font-bold text-gray-900"
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
                  letterSpacing: '-0.03em',
                }}
              >
                30+
              </p>
              <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">Years Active</p>
            </div>
            <div>
              <p
                className="font-bold text-gray-900"
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
                  letterSpacing: '-0.03em',
                }}
              >
                3
              </p>
              <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">Languages</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}

export default Hero
