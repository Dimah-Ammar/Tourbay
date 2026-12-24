import styles from '../styles/Home.module.css'
import hero1 from '../assets/hero-1.webp'
import hero2 from '../assets/hero-2.webp'
import hero3 from '../assets/hero-3.webp'

function Home() {
  return (
    <main className={styles.home}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>
  <span>Explore</span> The New World
  <br />
  With Tourbay
</h1>

<p>
  No matter where in the world you want to go, we can help get you there and
  make your tour a stupendous memory.
</p>

          <button className={styles.exploreButton}>
            Explore Now
          </button>
        </div>

        <div className={styles.heroImages}>
  <div className={styles.imageLeft}>
    <img src={hero3} alt="Travel destination" />
  </div>

  <div className={styles.imageRight}>
    <img src={hero2} alt="Beautiful travel destination" />
    <img src={hero1} alt="Scenic travel destination" />
  </div>
</div>
      </section>
    </main>
  )
}

export default Home
