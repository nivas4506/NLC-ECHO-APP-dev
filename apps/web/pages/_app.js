import '../styles/globals.css'
import { useEffect } from 'react'

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    // Parallax scrolling effect for 3D depth
    const handleScroll = () => {
      const scrolled = window.pageYOffset
      const parallaxElements = document.querySelectorAll('.parallax-element')
      const parallaxBg = document.querySelectorAll('.parallax-bg')
      const parallaxMid = document.querySelectorAll('.parallax-mid')
      const parallaxFront = document.querySelectorAll('.parallax-front')

      // Apply different scroll speeds for depth effect
      parallaxBg.forEach(element => {
        const speed = 0.5
        element.style.transform = `translateZ(-10px) scale(1.1) translateY(${scrolled * speed}px)`
      })

      parallaxMid.forEach(element => {
        const speed = 0.3
        element.style.transform = `translateZ(0px) translateY(${scrolled * speed}px)`
      })

      parallaxFront.forEach(element => {
        const speed = 0.1
        element.style.transform = `translateZ(10px) translateY(${scrolled * speed}px)`
      })

      // Mouse movement parallax effect
      const handleMouseMove = (e) => {
        const { clientX, clientY } = e
        const x = (clientX / window.innerWidth) * 100 - 50
        const y = (clientY / window.innerHeight) * 100 - 50

        parallaxElements.forEach(element => {
          const speed = parseFloat(element.dataset.speed) || 0.1
          element.style.transform = `translateX(${x * speed}px) translateY(${y * speed}px)`
        })
      }

      document.addEventListener('mousemove', handleMouseMove)

      return () => {
        document.removeEventListener('mousemove', handleMouseMove)
      }
    }

    window.addEventListener('scroll', handleScroll)

    // Initialize parallax elements
    const parallaxElements = document.querySelectorAll('.parallax-element')
    parallaxElements.forEach(element => {
      element.style.transition = 'transform 0.1s linear'
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return <Component {...pageProps} />
}

export default MyApp